import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { readFileSync } from 'node:fs'
import { describe, it, expect } from 'vitest'

/**
 * A package whose dependencies need a peer has to declare that peer itself. When it doesn't, npm can't share those
 * dependencies and gives each its own copy. Radix tracks open layers in module state, so separate copies mean a Select
 * inside a Dialog doesn't know about the dialog: Escape closes both, and the page is left locked.
 */
const root = resolve(__dirname, '../..')
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const require = createRequire(join(root, 'package.json'))

function manifestOf(name: string) {
  let directory = dirname(require.resolve(name))
  for (;;) {
    try {
      const found = JSON.parse(readFileSync(join(directory, 'package.json'), 'utf8'))
      if (found.name === name) return found
    } catch {
      // Not a package's folder: keep going up
    }
    directory = dirname(directory)
  }
}

describe('peer dependencies', () => {
  const radix = Object.keys(manifest.dependencies).filter((name) => name.startsWith('@radix-ui/'))

  it.each(radix)('declares what %s needs from the app', (name) => {
    const { peerDependencies = {}, peerDependenciesMeta = {} } = manifestOf(name)
    const required = Object.keys(peerDependencies).filter((peer) => !peerDependenciesMeta[peer]?.optional)
    const declared = { ...manifest.dependencies, ...manifest.peerDependencies }
    expect(required.filter((peer) => !(peer in declared))).toEqual([])
  })
})
