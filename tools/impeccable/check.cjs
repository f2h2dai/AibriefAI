const {spawnSync} = require('node:child_process')
const path = require('node:path')
const root = path.resolve(__dirname, '../..')
const cli = path.join(__dirname, 'node_modules/impeccable/cli/bin/cli.js')
function run(...args) {
  const result = spawnSync(process.execPath, [cli, ...args], {
    cwd: root, encoding: 'utf8', maxBuffer: 32*1024*1024,
    env: {...process.env, DO_NOT_TRACK:'1', IMPECCABLE_NO_UPDATE_CHECK:'1'}
  })
  if (result.error) throw result.error
  if (result.stderr) process.stderr.write(result.stderr)
  return result
}
if (process.argv[2] === 'install') {
  const result = run('install','--providers=codex','--scope=project','--no-hooks','-y')
  console.log(result.stdout)
  process.exit(result.status ?? 1)
}
const all = process.argv[2] === 'all'
const targets = all ? ['web/'] : ['web/assets/magazine','web/index.html']
const result = run('detect', ...targets, '--json')
if (![0,2].includes(result.status)) throw Error('Detector failed')
const findings = JSON.parse(result.stdout)
if (!Array.isArray(findings) || (result.status === 2 && !findings.length)) throw Error('Invalid detector report')
const counts = new Map()
for (const issue of findings) {
  const rule = issue.antipattern
  counts.set(rule,(counts.get(rule)||0)+1)
  console.log('%s:%s %s',path.relative(root,issue.file),issue.line || 1,rule)
}
console.log(targets, findings.length, Object.fromEntries(counts))
if (!all) {
  const limits = require('./baseline.json')
  for (const [rule,n] of counts) {
    if (n > (Object.hasOwn(limits,rule) ? limits[rule] : 0)) {
      console.error('Review increased findings for %s (%d)',rule,n)
      process.exitCode = 1
    }
  }
}
