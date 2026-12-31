import assert from 'node:assert/strict'
import test from 'node:test'
import { apply } from './index.js'

const parent = { provider: 'example-a', model: 'primary' }
const route = { provider: 'example-b', model: 'worker' }

function setup(header = { origin: 'subagent' }, options = {}) {
  const hooks = {}
  const state = { route, effort: '', current: parent, calls: 0 }
  apply({
    on: (event, callback) => { hooks[event] = callback },
    tools: { guard: fn => { hooks.guard = fn } },
    get: key => key === 'subagentModelSelection' ? { defaultRoute: () => state.route } : undefined,
  }, { reasoningEffort: { get: () => state.effort } })
  const agent = { session: { header }, options, model: {
    current: () => state.current,
    select: value => { state.current = value },
  } }
  return {
    state,
    tool: name => hooks.guard({ name }),
    create: () => hooks['agent/created']({ agent }),
    step: (modelSelection = state.current) => hooks['agent/pre-step'](
      { agent, modelSelection }, () => ++state.calls),
  }
}

for (const [name, header, options] of [
  ['regular', { origin: 'subagent' }],
  ['forked', { origin: 'fork', delegationDepth: 1 }],
  ['nested', { delegationDepth: 2 }],
  ['depth from options', {}, { subagentDepth: 1 }],
]) {
  test(`locks a child: ${name}`, () => {
    const { create, step, state } = setup(header, options)
    create()
    assert.deepEqual(state.current, route)
    assert.equal(step(), 1)
    assert.throws(() => step(parent), /blocked/)
    assert.equal(state.calls, 1)
  })
}

test('main sessions and user forks are not children', () => {
  for (const header of [{}, { origin: 'fork', parentSession: 'root' }]) {
    const { state, create, step } = setup(header)
    state.route = undefined
    create()
    assert.equal(state.current, parent)
    assert.equal(step(), 1)
  }
})

test('external Codex is denied, unrelated tools pass, missing routes fail closed', () => {
  const { state, tool, create, step } = setup()
  assert.match(tool('subagent_codex'), /Codex/)
  assert.equal(tool('subagent'), undefined)
  assert.equal(tool('subagent_fork'), undefined)
  for (const bad of [undefined, {}, { ...route, provider: ' ' }, { ...route, model: '' }]) {
    state.route = bad
    assert.match(tool('subagent'), /default/)
    assert.match(tool('subagent_fork'), /default/)
    assert.equal(tool('read'), undefined)
    assert.throws(create, /default/)
    assert.throws(() => step(), /default/)
    assert.equal(state.calls, 0)
  }
})

test('changes to provider or model stop the captured step before next()', () => {
  const { state, create, step } = setup()
  create()
  for (const next of [{ ...route, provider: 'example-c' }, { ...route, model: 'second' }]) {
    state.route = next
    assert.throws(() => step(), /blocked/)
    assert.deepEqual(state.current, next)
  }
  assert.equal(state.calls, 0)
})

test('effort can be pinned, changed and cleared independently', () => {
  const { state, create, step } = setup()
  state.effort = ' high '
  create()
  assert.deepEqual(state.current, { ...route, reasoningEffort: 'high' })
  assert.throws(() => step(route), /blocked/)
  assert.equal(step(), 1)
  state.effort = 'low'
  assert.throws(() => step(), /blocked/)
  assert.equal(state.current.reasoningEffort, 'low')
  state.effort = ''
  assert.equal(step({ ...route, reasoningEffort: 'high' }), 2)
})
