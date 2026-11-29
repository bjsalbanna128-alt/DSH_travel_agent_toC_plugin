/** 插件入口：宿主工厂取一次 React，交给 shell 组装。 */
import { createPlugin } from './shell/index.js'

export function factory(hostRequire) {
  return createPlugin(hostRequire('react'))
}
