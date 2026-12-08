import { execFileSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'

/**
 * The embedded kernel is adapted from yaovi-agent, whose internal names were renamed to yaoyao
 * (environment variables, control RPCs, toolset, module names). Code synced from upstream must be
 * renamed the same way, or the worker and the server stop agreeing on those names.
 *
 * Only source attribution may still name the upstream project: `Adapted from yaovi-agent …` file
 * headers, Markdown notices and docs, and the vendored build stamp.
 */
const EXCLUDED = [':!docs/', ':!*.md', ':!runtime/hermes/install-stamp.json', ':!tests/upstreamNaming.test.ts']
const ATTRIBUTION = /Adapted from yaovi-agent\b/

function git(args: string[]): string[] {
  return execFileSync('git', args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 }).split('\n').filter(Boolean)
}

/** Lines naming upstream, in tracked files and in new files not yet added (a fresh upstream sync). */
function upstreamNames(): string[] {
  try {
    return git(['grep', '--untracked', '-nIi', 'yaovi', '--', '.', ...EXCLUDED])
  } catch (error) {
    // `git grep` exits 1 when nothing matches.
    if ((error as { status?: number }).status === 1) return []
    throw error
  }
}

describe('upstream naming', () => {
  it('uses yaoyao for internal identifiers outside source attribution', () => {
    const leftovers = upstreamNames().filter(line => !ATTRIBUTION.test(line))
    expect(leftovers, '从 yaovi-agent 同步的代码需要把 YAOVI_* / yaovi_* / Yaovi 改为 yaoyao').toEqual([])
  })

  it('uses yaoyao in file names', () => {
    const files = git(['ls-files', '--cached', '--others', '--exclude-standard']).filter(path => /yaovi/i.test(path))
    expect(files, '从 yaovi-agent 同步的文件名需要改为 yaoyao（如 yaovi_memory.py → yaoyao_memory.py）').toEqual([])
  })
})
