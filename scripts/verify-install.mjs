import assert from 'node:assert/strict'
import { readFile, realpath } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { isAbsolute, relative, resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = await realpath(process.argv[2])
const installed = createRequire(resolve(root, 'package.json'))
const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
const bundle = installed.resolve(manifest.name + '/package.json')
const plugin = createRequire(bundle)
const { version, dependencies } = plugin(bundle)
assert.equal(version, manifest.version)

for (const component of ['controller', 'panel']) {
  const name = manifest.name + '-' + component
  assert.equal(dependencies[name], version)
  assert.equal(plugin(name + '/package.json').version, version)
  const entry = await realpath(plugin.resolve(name))
  const path = relative(root, entry)
  assert.ok(!isAbsolute(path) && !path.startsWith('..' + sep), name + ' resolved outside the test installation')
  await import(pathToFileURL(entry).href)
  console.log('Loaded', name, version)
}
