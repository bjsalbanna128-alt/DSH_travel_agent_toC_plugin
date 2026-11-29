#!/usr/bin/env node
/**
 * 构建：src/**.js（ES 模块）→ client.js（宿主加载的单文件产物）。
 *
 * 为什么不用 esbuild：本机无外网、npm registry 不可达，装不了打包工具。
 * 这里用零依赖的仓库内构建器，只支持本插件实际使用到的 ESM 子集，
 * 遇到不支持的写法会直接报错（不会静默产出坏包）：
 *   - import { a, b as c } from './x.js'   （必须单行、必须相对路径）
 *   - export function / export const / export let / export class
 *   - export { a, b }
 * React 不由构建器解析：它由宿主工厂通过 hostRequire('react') 取，
 * 产物里不会内嵌第二份 React。
 *
 * 用法：node build.mjs [--check]
 *   --check 只构建到内存并比对现有 client.js 是否与源码一致（CI 用）。
 */
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'

const ROOT = path.dirname(fileURLToPath(import.meta.url))
const SRC_DIR = path.join(ROOT, 'src')
const OUT_FILE = path.join(ROOT, 'client.js')
const PLUGIN_ID = 'travel-client'

function walk(dir) {
  const out = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walk(full))
    else if (entry.isFile() && entry.name.endsWith('.js')) out.push(full)
  }
  return out
}

function moduleId(file) {
  return path.relative(SRC_DIR, file).split(path.sep).join('/')
}

function resolveImport(fromId, spec) {
  if (!spec.startsWith('.')) {
    throw new Error(`${fromId}: 只允许相对导入，收到 "${spec}"`)
  }
  const base = path.posix.dirname(fromId)
  const id = path.posix.normalize(path.posix.join(base, spec))
  if (id.startsWith('..')) throw new Error(`${fromId}: 导入越出 src/：${spec}`)
  return id
}

function transform(id, source) {
  const exported = new Set()
  const body = []
  const lines = source.split('\n')

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]
    let m
    if ((m = line.match(/^(\s*)import\s+\{([^}]*)\}\s+from\s+'([^']+)'\s*$/))) {
      const indent = m[1]
      const names = m[2]
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => {
          const parts = s.split(/\s+as\s+/)
          return parts.length === 2 ? `${parts[0].trim()}: ${parts[1].trim()}` : s
        })
      body.push(`${indent}const { ${names.join(', ')} } = __require('${resolveImport(id, m[3])}')`)
      continue
    }
    // export { a, b } —— 允许写成多行
    if (/^\s*export\s*\{/.test(line)) {
      let chunk = line.replace(/^\s*export\s*\{/, '')
      while (chunk.indexOf('}') < 0 && index + 1 < lines.length) {
        index += 1
        chunk += ' ' + lines[index]
      }
      const inner = chunk.replace(/\}\s*$/, '')
      for (const name of inner.split(',').map((s) => s.trim()).filter(Boolean)) {
        if (name) exported.add(name)
      }
      continue
    }
    if ((m = line.match(/^(\s*)export\s+(?:async\s+function|function|const|let|class)\s+([A-Za-z_$][\w$]*)/))) {
      exported.add(m[2])
      body.push(line.replace(/^(\s*)export\s+/, '$1'))
      continue
    }
    if (/^\s*export\s+/.test(line)) throw new Error(`${id}: 不支持的 export 写法 → ${line.trim()}`)
    if (/^\s*import\s/.test(line)) throw new Error(`${id}: 不支持的 import 写法 → ${line.trim()}`)
    body.push(line)
  }

  if (exported.size > 0) {
    body.push('', `module.exports = { ${[...exported].sort().join(', ')} }`)
  }
  return body.join('\n')
}

function build() {
  const files = walk(SRC_DIR).sort()
  if (files.length === 0) throw new Error('src/ 下没有源码')

  const modules = files.map((file) => {
    const id = moduleId(file)
    return { id, code: transform(id, fs.readFileSync(file, 'utf8')) }
  })

  const parts = []
  parts.push('/*')
  parts.push(' * 由 build.mjs 从 src/ 生成，不要直接改本文件。')
  parts.push(` * 源码模块 ${modules.length} 个；改完跑 node build.mjs 重新生成。`)
  parts.push(' * 宿主加载格式：window.__ModuleLoader__.load({ id, factory(hostRequire) })')
  parts.push(' */')
  parts.push('window.__ModuleLoader__.load({')
  parts.push(`  id: '${PLUGIN_ID}',`)
  parts.push('  factory(hostRequire) {')
  parts.push('    const __modules = Object.create(null)')
  parts.push('    const __cache = Object.create(null)')
  parts.push('    function __define(id, body) { __modules[id] = body }')
  parts.push('    function __require(id) {')
  parts.push('      if (__cache[id]) return __cache[id].exports')
  parts.push("      if (!__modules[id]) throw new Error('travel-client: 模块未定义 ' + id)")
  parts.push('      const module = { exports: {} }')
  parts.push('      __cache[id] = module')
  parts.push('      __modules[id](module, module.exports, __require)')
  parts.push('      return module.exports')
  parts.push('    }')

  for (const mod of modules) {
    parts.push('')
    parts.push(`    __define(${JSON.stringify(mod.id)}, function (module, exports, __require) {`)
    parts.push(mod.code)
    parts.push('    })')
  }

  parts.push('')
  parts.push("    return __require('entry.js').factory(hostRequire)")
  parts.push('  },')
  parts.push('})')
  parts.push('')

  const bundle = parts.join('\n')
  // 产物必须能被当作普通脚本解析；这里只做语法校验，不执行宿主环境。
  // eslint-disable-next-line no-new-func
  new Function(bundle)

  return { bundle, modules }
}

function main() {
  const check = process.argv.includes('--check')
  const { bundle, modules } = build()
  const digest = crypto.createHash('sha256').update(bundle).digest('hex')

  if (check) {
    const current = fs.existsSync(OUT_FILE) ? fs.readFileSync(OUT_FILE, 'utf8') : ''
    const same = current === bundle
    console.log(`${same ? 'UP-TO-DATE' : 'STALE'}  client.js  ${same ? '' : '(需要重新构建)'}`)
    process.exit(same ? 0 : 1)
  }

  fs.writeFileSync(OUT_FILE, bundle, 'utf8')
  const kb = (bundle.length / 1024).toFixed(1)
  console.log(`built client.js  ${modules.length} modules  ${kb} KB  sha256=${digest.slice(0, 16)}`)
}

main()
