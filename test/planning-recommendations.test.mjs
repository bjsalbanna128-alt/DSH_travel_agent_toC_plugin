import assert from 'node:assert/strict'
import { test } from 'node:test'
import { loadRecommendationCover, loadRecommendations } from '../src/planning/recommendations.js'
import { API_BASE } from '../src/shared/api.js'

function card(id, version = 1) {
  return { id, version, title: '推荐 ' + id, place: '大理', short_text: '漫步古城',
    cover_url: '/api/v1/recommendations/' + id + '/versions/' + version + '/cover' }
}

test('已登录游客读取投放列表，保持服务端顺序与发布版本', async t => {
  const first = card('z', 2)
  const second = card('a')
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => Response.json([first, second]))
  const result = await loadRecommendations('test-token', new AbortController().signal)
  assert.deepEqual(result, [first, second])
  const [url, init] = fetchMock.mock.calls[0].arguments
  assert.equal(url, API_BASE + '/api/v1/recommendations')
  assert.equal(init.headers.Authorization, 'Bearer test-token')
  assert.equal(init.cache, 'no-store')
})

test('空投放列表有效，拒绝畸形列表和指向其他地址的封面', async t => {
  const valid = card('inside')
  const invalid = { ...card('outside'), cover_url: 'https://example.test/photo' }
  const mock = t.mock.method(globalThis, 'fetch', async () => Response.json([]))
  assert.deepEqual(await loadRecommendations('guest', new AbortController().signal), [])
  mock.mock.mockImplementation(async () => Response.json([invalid, null, valid, { ...card('invalid'), version: 0, cover_url: null }]))
  assert.deepEqual(await loadRecommendations('guest', new AbortController().signal), [valid])
  mock.mock.mockImplementation(async () => Response.json({ items: [valid] }))
  await assert.rejects(loadRecommendations('guest', new AbortController().signal), /格式无效/)
  await assert.rejects(loadRecommendationCover(invalid, 'guest', new AbortController().signal), /地址无效/)
  assert.equal(mock.mock.callCount(), 3)
})

test('封面按发布版本并带当前凭证请求，区分下架和过期登录', async t => {
  const item = card('test', 7)
  const mock = t.mock.method(globalThis, 'fetch', async () => new Response('fixture', {
    headers: { 'Content-Type': 'image/png' },
  }))
  const controller = new AbortController()
  const blob = await loadRecommendationCover(item, 'guest', controller.signal)
  assert.equal(blob.type, 'image/png')
  const [url, init] = mock.mock.calls[0].arguments
  assert.equal(url, API_BASE + item.cover_url)
  assert.equal(init.headers.Authorization, 'Bearer guest')
  assert.equal(init.redirect, 'error')
  controller.abort()
  assert.equal(init.signal.aborted, true)
  mock.mock.mockImplementation(async () => new Response(null, { status: 404 }))
  await assert.rejects(loadRecommendationCover(item, 'guest', new AbortController().signal), { status: 404 })
  mock.mock.mockImplementation(async () => new Response(null, { status: 401 }))
  await assert.rejects(loadRecommendations('guest', new AbortController().signal), { status: 401 })
})
