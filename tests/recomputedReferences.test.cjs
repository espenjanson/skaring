const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { loadTypeScript } = require('./helpers/loadTypeScript.cjs')
const { buildDataExport } = loadTypeScript('file/dataExport.ts')
const { readExport, compareExports } = require('../simulation/compare.cjs')

const simulation = path.join(__dirname, '../simulation')
const main = [
  '01_S0201-S0450', '02_S0451-S0700', '03_S0701-S0950', '04_S0951-S1200',
]
const groups = [
  { name: 'pilot', first: 1, count: 200, dir: 'registreringer', windows: '261113 1128 Dataexport registreringer.dat' },
  ...main.map((folder, index) => ({
    name: `main ${index + 1}`, first: 201 + 250 * index, count: 250,
    dir: `main/${folder}`, windows: `main/exports/261113 Win 0${index + 1}.dat`,
  })),
  { name: 'clinical', first: 1201, count: 250, dir: 'clinical/registreringer', windows: 'clinical/exports/clinical_windows.dat' },
]

// The 14 ordinary registrations are recomputed by dataExport.test.cjs with their documented exceptions.
for (const { name, first, count, dir, windows } of groups) {
  test(`recompute the ${count} simulated registrations from the ${name} group against Windows`, async () => {
    const expected = Array.from({ length: count }, (_, i) => `S${String(first + i).padStart(4, '0')}`)
    const registrationDir = path.join(simulation, dir)
    assert.deepEqual(fs.readdirSync(registrationDir).sort(), expected)
    const reference = readExport(fs.readFileSync(path.join(simulation, windows)), windows, 'windows-1252')
    assert.deepEqual([...reference.rows.keys()].sort(), expected)
    const fresh = await buildDataExport(expected.map(name => ({
      name, webkitRelativePath: `Registrations/${name}`,
      arrayBuffer: async () => Uint8Array.from(fs.readFileSync(path.join(registrationDir, name))).buffer,
    })))
    assert.equal(fresh.kind, 'ready', JSON.stringify(fresh))
    assert.equal(fresh.count, count)
    const web = readExport(fresh.bytes, 'fresh web export', 'utf-8')
    assert.deepEqual([...web.rows.keys()].sort(), expected)
    const result = compareExports(reference, web)
    assert.deepEqual(result.matched, expected)
    assert.deepEqual(result.deviations, [])
    assert.equal(result.columns.filter(column => column.compared === count && column.exact === count).length, 13)
    assert.equal(result.combinedNotes.exact, count)
  })
}
