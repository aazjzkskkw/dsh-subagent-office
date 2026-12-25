import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = readFileSync(join(root, 'client.js'), 'utf8')
const match = source.match(/\/\/ -- office-model:start([\s\S]*?)\/\/ -- office-model:end/)
assert.ok(match, 'office model markers must exist')
const model = new Function(`${match[1]}
return { WHALE_GIRL_MOODS, whaleGirlKeyOf, modeKeyOf, catalogOf, isRunning, rootStatusOf, childStatusOf, tokenTotalOf, elapsedFromTiming,
  formatElapsed, formatTokens, findTreeRoot, taskRank, bestTask, buildOffice }`)()
const assetsMatch = source.match(/\/\/ -- whale-assets:start([\s\S]*?)\/\/ -- whale-assets:end/)
assert.ok(assetsMatch, 'whale asset markers must exist')
const whaleAssets = new Function(`${assetsMatch[1]}
return WHALE_GIRL_ASSETS`)()

const now = 1_000_000
const t = (key, params = {}) => {
  const templates = {
    'duration.seconds': '{value}s',
    'duration.minutes': '{m}m {s}s',
    'duration.hours': '{h}h {m}m',
    'duration.days': '{d}d {h}h',
  }
  return templates[key].replace(/\{(\w+)\}/g, (_, name) => String(params[name]))
}
const address = (id) => ({
  a: { parentSessionId: 'root', childSessionId: 'a', mode: 'continuable' },
  a1: { parentSessionId: 'a', childSessionId: 'a1', mode: 'continuable' },
}[id])

const projections = {
  root: { state: 'ready', values: { subagentCatalog: [
    { id: 'a', label: 'Researcher', name: 'researcher', mode: 'continuable', createdAt: 1 },
    { id: 'b', label: 'Build fix', mode: 'one-shot', createdAt: 2 },
    { id: 'c', label: 'Codex task', name: 'codex', mode: 'external', createdAt: 3 },
    { id: 'd', label: 'Reviewer', name: 'reviewer', mode: 'continuable', createdAt: 4 },
  ] } },
  a: { state: 'ready', values: { subagentCatalog: [
    { id: 'a1', label: 'Nested', name: 'nested', mode: 'continuable', createdAt: 5 },
  ] } },
  a1: { state: 'ready', values: {} },
  b: { state: 'ready', values: {} },
  c: { state: 'ready', values: {} },
  d: { state: 'ready', values: {} },
}
const timing = (extra) => ({ settledMs: 2000, ...extra })
const summaries = {
  root: { title: 'Ship it', running: false, projectionValues: {
    tokenUsage: { uncachedInputTokens: 100, outputTokens: 50, cacheReadTokens: 25, cacheWriteTokens: 25 },
  } },
  a: { title: 'Researcher session', running: true, projectionValues: {
    tokenUsage: { uncachedInputTokens: 400, outputTokens: 100, cacheReadTokens: 0, cacheWriteTokens: 0 },
    subagentTiming: timing({ settledMs: 5000, active: { since: now - 3000, through: now - 1000 } }),
  } },
  a1: { title: 'Nested session', running: true, projectionValues: {
    subagentTiming: timing({ active: { since: now - 1500, through: now - 500 } }),
  } },
  b: { title: 'Build fix session', running: false, projectionValues: { subagentTiming: timing({ lastTurnCompleted: true }) } },
  d: { title: 'Reviewer session', running: false, projectionValues: { subagentTiming: timing({ lastTurnCompleted: false }) } },
}
const statuses = new Map([
  ['root', { running: false }],
  ['a', { running: true }],
  ['a1', { running: true }],
  ['b', { running: false }],
  ['d', { running: false, pendingInteraction: { kind: 'approval', key: 'k', sessionId: 'd' } }],
])
const teamProjection = { enabled: true, tasks: [
  { id: 't1', subject: 'Do research', description: 'dig', status: 'in_progress', ownerId: 'a' },
  { id: 't2', subject: 'Extra polish', description: 'polish', status: 'pending', ownerId: 'a' },
  { id: 't3', subject: 'Review PR', description: 'review', status: 'completed', ownerId: 'd' },
  { id: 't4', subject: 'Unassigned', description: 'none', status: 'pending' },
] }

// Whale-girl variety, embedded sprites, and mode locale keys.
assert.equal(model.whaleGirlKeyOf('a', 'working'), 'nervous-0')
assert.equal(model.whaleGirlKeyOf('a', 'attention'), 'nervous-1')
assert.ok(['steady-0', 'steady-1'].includes(model.whaleGirlKeyOf('a', 'done')))
assert.ok(['panic-0', 'panic-1'].includes(model.whaleGirlKeyOf('a', 'trouble')))
assert.ok(['slight-0', 'slight-1', 'wobbly-0', 'wobbly-1'].includes(model.whaleGirlKeyOf('a', 'idle')))
assert.equal(model.whaleGirlKeyOf('a', 'nonsense'), model.whaleGirlKeyOf('a', 'idle'))
assert.equal(model.whaleGirlKeyOf('a', 'done'), model.whaleGirlKeyOf('a', 'done'))
for (const keys of Object.values(model.WHALE_GIRL_MOODS)) {
  for (const key of keys) {
    assert.match(whaleAssets[key] ?? '', /^data:image\/webp;base64,[A-Za-z0-9+/=]+$/, `missing embedded sprite ${key}`)
  }
}
assert.equal(model.modeKeyOf('one-shot'), 'mode.oneShot')
assert.equal(model.modeKeyOf('continuable'), 'mode.continuable')
assert.equal(model.modeKeyOf('external'), 'mode.external')
assert.equal(model.modeKeyOf('unknown'), 'mode.unknown')
assert.equal(model.modeKeyOf('mystery'), 'mode.unknown')

// Root resolution: live address first, cached catalog fallback, and cycle safety.
assert.equal(model.findTreeRoot('a1', projections, address), 'root')
assert.equal(model.findTreeRoot('a1', projections, () => undefined), 'root')
assert.equal(model.findTreeRoot('a', projections, () => ({ parentSessionId: 'a' })), 'a')
assert.equal(model.findTreeRoot('a1', projections, (id) => (id === 'a1' ? { parentSessionId: 'a' } : { parentSessionId: 'a' })), 'a')
assert.equal(model.findTreeRoot('solo', {}, () => undefined), 'solo')

// Office model, viewed from a nested child session.
const office = model.buildOffice({
  sessionId: 'a1', rootId: 'root', projections, summaries, statuses, teamProjection,
})
assert.equal(office.rootId, 'root')
assert.deepEqual(office.nodes.map((node) => node.id), ['root', 'a', 'a1', 'b', 'c', 'd'])
const byId = new Map(office.nodes.map((node) => [node.id, node]))

assert.equal(byId.get('root').status, 'idle')
assert.equal(byId.get('a').status, 'working')
assert.equal(byId.get('a1').status, 'working')
assert.equal(byId.get('b').status, 'done')
assert.equal(byId.get('c').status, 'external')
assert.equal(byId.get('d').status, 'attention')
assert.equal(byId.get('a').parentName, 'lead')
assert.equal(byId.get('a1').parentName, 'researcher')

// Current session and navigation targets.
assert.equal(byId.get('root').canOpen, true)
assert.equal(byId.get('root').target, 'root')
assert.deepEqual(byId.get('a').target, { parentSessionId: 'root', childSessionId: 'a', mode: 'continuable' })
assert.equal(byId.get('a').canOpen, true)
assert.equal(byId.get('a1').canOpen, false)
assert.equal(byId.get('c').canOpen, false)
assert.equal(byId.get('c').target, null)
assert.deepEqual(byId.get('a1').path, ['researcher'])

// Labels and chips.
assert.equal(byId.get('root').label, 'Ship it')
assert.equal(byId.get('a').label, 'Researcher')
assert.equal(byId.get('a').chip, 'researcher')
assert.equal(byId.get('b').label, 'Build fix')
assert.equal(byId.get('b').chip, null)
assert.equal(byId.get('c').chip, 'external')

// Timing, tokens, tasks.
assert.equal(model.elapsedFromTiming(byId.get('a').timing, true, now), 8000)
assert.equal(model.formatElapsed(8000, t), '8s')
assert.equal(model.formatElapsed(65_000, t), '1m 05s')
assert.equal(model.formatElapsed(3_780_000, t), '1h 03m')
assert.equal(model.formatElapsed(90_000_000, t), '1d 1h')
assert.equal(model.elapsedFromTiming(byId.get('b').timing, false, now), 2000)
assert.equal(byId.get('root').tokens, 200)
assert.equal(model.formatTokens(200), '200')
assert.equal(model.formatTokens(12_345), '12.3k')
assert.equal(model.formatTokens(2_500_000), '2.5M')
assert.equal(byId.get('a').task.subject, 'Do research')
assert.equal(byId.get('a').taskCount, 2)
assert.equal(byId.get('d').task, null)
assert.equal(byId.get('b').task, null)
assert.equal(byId.get('c').task, null)

// Root view: the root is current and all children open normally.
const rootView = model.buildOffice({ sessionId: 'root', rootId: 'root', projections, summaries, statuses, teamProjection })
const rootNode = rootView.nodes.find((node) => node.id === 'root')
assert.equal(rootNode.canOpen, false)
assert.equal(rootNode.status, 'idle')

// A lone root hides the section (nodes.length <= 1).
const solo = model.buildOffice({
  sessionId: 'solo', rootId: 'solo', projections: {}, summaries: { solo: { title: 'Solo' } }, statuses: new Map(), teamProjection: undefined,
})
assert.equal(solo.nodes.length, 1)

// Failure and completion-failed heuristics, plus cycle safety.
const aEntry = { id: 'x', mode: 'continuable', label: 'X', createdAt: 1 }
assert.equal(model.childStatusOf(aEntry, { projectionValues: { subagentTiming: { settledMs: 0, lastTurnCompleted: false } } }, undefined), 'stopped')
assert.equal(model.childStatusOf(aEntry, {}, { running: false, completionFailed: true }), 'trouble')
assert.equal(
  model.childStatusOf(aEntry, { projectionValues: { subagentTiming: { settledMs: 0, lastTurnCompleted: false } } }, { running: false, completionFailed: true }),
  'trouble',
)
const cyclic = {
  root: { state: 'ready', values: { subagentCatalog: [aEntry] } },
  x: { state: 'ready', values: { subagentCatalog: [{ id: 'root', mode: 'continuable', label: 'Root', createdAt: 2 }] } },
}
const cyclicOffice = model.buildOffice({ sessionId: 'root', rootId: 'root', projections: cyclic, summaries: {}, statuses: new Map(), teamProjection: undefined })
assert.deepEqual(cyclicOffice.nodes.map((node) => node.id), ['root', 'x'])

console.log('office model tests: 40 assertions passed')
