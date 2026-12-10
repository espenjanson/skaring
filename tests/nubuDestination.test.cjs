const { test } = require('node:test')
const assert = require('node:assert/strict')
const { loadTypeScript } = require('./helpers/loadTypeScript.cjs')
const { localNubuIntroduction, findNubuIntroduction } = loadTypeScript('file/nubuDestination.ts')

test('the introduction is the parent of all three program URL forms, with no search or fragment', () => {
  for (const ending of ['', '/', '/index.html']) {
    const program = new URL(`http://localhost/copy/nubu/program${ending}?private=1#local`)
    assert.equal(localNubuIntroduction(program).href, 'http://localhost/copy/nubu/')
  }
  assert.equal(localNubuIntroduction(new URL('http://localhost/')), null)
  assert.equal(localNubuIntroduction(new URL('file:///C:/copy/nubu/program/index.html')), null)
})

test('the destination probe requests only same-origin HTML without credentials or referrer', async t => {
  const request = t.mock.method(globalThis, 'fetch', async () => new Response(null, {
    headers: { 'content-type': 'text/html; charset=utf-8' },
  }))
  const program = new URL('https://example.test/nubu/program/?private=1')
  assert.equal(await findNubuIntroduction(program), 'https://example.test/nubu/')
  const [candidate, options] = request.mock.calls[0].arguments
  assert.equal(candidate.href, 'https://example.test/nubu/index.html')
  assert.equal(options.method, 'HEAD')
  assert.equal(options.mode, 'same-origin')
  assert.equal(options.credentials, 'omit')
  assert.equal(options.referrerPolicy, 'no-referrer')
  assert.equal(options.redirect, 'error')
  assert.equal(options.body, undefined)
  request.mock.mockImplementation(async () => new Response(null, { status: 404 }))
  assert.equal(await findNubuIntroduction(program), null)
  request.mock.mockImplementation(async () => new Response(null, { headers: { 'content-type': 'application/pdf' } }))
  assert.equal(await findNubuIntroduction(program), null)
  request.mock.mockImplementation(async () => { throw new TypeError('Test failed request') })
  assert.equal(await findNubuIntroduction(program), null)
})
