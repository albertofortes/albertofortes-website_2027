import { describe, it, expect } from 'vitest'
import fs from 'fs'
import path from 'path'
import fc from 'fast-check'
import { processMarkdown, parsePostFile, discoverPostFiles } from './blog'

/**
 * Preservation property tests for the GFM table fix.
 *
 * Property 2: Preservation - Non-Table Content Is Unchanged
 * Validates: Requirements 3.1, 3.2, 3.3, 3.4
 *
 * Methodology: observation-first. These tests capture the CURRENT (unfixed)
 * HTML output of `processMarkdown` as golden baselines and then assert the
 * pipeline reproduces them exactly. They are written and first run BEFORE the
 * `remark-gfm` fix, so the captured snapshots/fixtures ARE the "original"
 * output. When task 3.3 re-runs these same tests on the FIXED code, any
 * divergence on non-table input surfaces as a snapshot/fixture mismatch — the
 * "original vs fixed" equality oracle for Property 2.
 *
 * Two oracles are used:
 *   1. Real-post golden snapshots — every post in data/blog/*.md that contains
 *      no top-level GFM table is snapshotted to __snapshots__/. Posts that DO
 *      contain a table are excluded here (validated under Property 1).
 *   2. Deterministic property-based fixtures — random non-table CommonMark is
 *      generated with a fixed seed; the input→output pairs are persisted to a
 *      committed golden fixture on first run and replayed on every run. Because
 *      the seed is pinned, the generated inputs are reproducible, so the fixed
 *      pipeline must reproduce each stored output byte-for-byte.
 *
 * EXPECTED OUTCOME on UNFIXED code: all tests PASS (baseline is captured).
 */

// --- Table detection (for excluding table posts from the equality oracle) ----

/**
 * Removes fenced code blocks (``` ... ```) so that pipe/dash lines living
 * inside code are not mistaken for GFM tables. Fenced code is never parsed as a
 * table, so it must not trigger exclusion.
 */
function stripFencedCode(input: string): string {
  const lines = input.split('\n')
  const out: string[] = []
  let inFence = false
  let fenceMarker = ''
  for (const line of lines) {
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/)
    if (fenceMatch) {
      const marker = fenceMatch[1][0]
      if (!inFence) {
        inFence = true
        fenceMarker = marker
        continue
      } else if (marker === fenceMarker) {
        inFence = false
        fenceMarker = ''
        continue
      }
    }
    if (!inFence) out.push(line)
  }
  return out.join('\n')
}

/**
 * True when `input` contains a valid top-level GFM table: a header row, a
 * delimiter row of dashes (optionally with alignment colons), and at least one
 * data row, all using pipe `|` separators. Fenced code is stripped first.
 */
function containsValidGfmTable(input: string): boolean {
  const source = stripFencedCode(input)
  const lines = source.split('\n')
  for (let i = 0; i + 2 < lines.length + 1 && i + 1 < lines.length; i++) {
    const header = lines[i]
    const delimiter = lines[i + 1]
    const data = lines[i + 2]
    const isHeader = header !== undefined && header.includes('|')
    const isDelimiter =
      delimiter !== undefined &&
      delimiter.includes('|') &&
      /^\s*\|?\s*:?-{1,}:?\s*(\|\s*:?-{1,}:?\s*)*\|?\s*$/.test(delimiter)
    const isData = data !== undefined && data.includes('|')
    if (isHeader && isDelimiter && isData) return true
  }
  return false
}

// --- Oracle 1: real-post golden snapshots ------------------------------------

describe('preservation — real post corpus golden snapshots (Property 2)', () => {
  const files = discoverPostFiles().sort()

  // Partition the corpus: non-table posts form the equality oracle; table
  // posts are excluded here and covered by Property 1.
  const nonTablePosts: string[] = []
  const tablePosts: string[] = []
  for (const filename of files) {
    const parsed = parsePostFile(filename)
    if (!parsed) continue
    if (containsValidGfmTable(parsed.content)) tablePosts.push(filename)
    else nonTablePosts.push(filename)
  }

  it('discovers a non-empty corpus of non-table posts to preserve', () => {
    expect(nonTablePosts.length).toBeGreaterThan(0)
  })

  it('excludes posts that contain a top-level GFM table from the equality oracle', () => {
    // Documented baseline: dockerlabs-tron.md has a genuine GFM table.
    expect(tablePosts).toContain('dockerlabs-tron.md')
  })

  for (const filename of nonTablePosts) {
    it(`renders ${filename} identically to the captured original`, async () => {
      const parsed = parsePostFile(filename)
      expect(parsed, `post ${filename} should parse`).not.toBeNull()
      const html = await processMarkdown(parsed!.content)
      const snapshotPath = path.join(
        __dirname,
        '__snapshots__',
        'preservation',
        `${filename}.html`
      )
      await expect(html).toMatchFileSnapshot(snapshotPath)
    })
  }
})

// --- Observation-first targeted preservation cases ---------------------------

describe('preservation — targeted non-table behaviors (Property 2)', () => {
  it('fenced code block keeps Prism highlighting and line numbers (Req 3.1)', async () => {
    const input = ['```js', "const x = 1\nconsole.log(x)", '```', ''].join('\n')
    expect(containsValidGfmTable(input)).toBe(false)
    const html = await processMarkdown(input)
    // Observed rehype-prism-plus output: language class + line-number markup.
    expect(html).toMatch(/language-js/)
    expect(html).toMatch(/line-number/)
    await expect(html).toMatchFileSnapshot(
      path.join(__dirname, '__snapshots__', 'preservation', '_code-block.html')
    )
  })

  it('external link keeps target=_blank and rel=noopener noreferrer (Req 3.2)', async () => {
    const input = 'See [example](https://example.com) for details.\n'
    expect(containsValidGfmTable(input)).toBe(false)
    const html = await processMarkdown(input)
    expect(html).toMatch(/target="_blank"/)
    expect(html).toMatch(/rel="noopener noreferrer"/)
    await expect(html).toMatchFileSnapshot(
      path.join(__dirname, '__snapshots__', 'preservation', '_external-link.html')
    )
  })

  it('CommonMark constructs render as captured (Req 3.3)', async () => {
    const input = [
      '# Heading 1',
      '',
      '## Heading 2',
      '',
      'A paragraph with **bold**, *italic*, and `inline code`.',
      '',
      '- item one',
      '- item two',
      '  - nested',
      '',
      '1. first',
      '2. second',
      '',
      '> a blockquote',
      '',
      '![alt text](/images/blog/hello-world.png)',
      '',
      '<div class="raw">raw block html</div>',
      '',
      'Inline <strong>raw html</strong> too.',
      '',
    ].join('\n')
    expect(containsValidGfmTable(input)).toBe(false)
    const html = await processMarkdown(input)
    await expect(html).toMatchFileSnapshot(
      path.join(__dirname, '__snapshots__', 'preservation', '_commonmark.html')
    )
  })
})

// --- Oracle 2: deterministic property-based equality fixtures ----------------

type Fixture = { input: string; output: string }

const FIXTURE_PATH = path.join(
  __dirname,
  '__snapshots__',
  'preservation',
  'property-fixtures.json'
)

// Pinned seed makes the generated sample reproducible across runs, so the same
// inputs are replayed after the fix. Changing the seed/numRuns would require
// regenerating the fixture, which must only ever be done on UNFIXED code.
const SEED = 424242
const NUM_SAMPLES = 60

/**
 * Non-table CommonMark generator. Deliberately avoids GFM-only syntax
 * (tables, strikethrough `~~`, task lists `- [ ]`, bare autolink URLs,
 * footnotes `[^1]`) so the original-vs-fixed equality oracle is meaningful:
 * remark-gfm must not change pure CommonMark output.
 */
const inlineTextArb = fc
  .stringMatching(/^[A-Za-z0-9 ]{1,40}$/)
  .filter((s) => s.trim().length > 0)

const wordArb = fc
  .stringMatching(/^[A-Za-z0-9]{1,12}$/)
  .filter((s) => s.length > 0)

const paragraphArb = inlineTextArb.map((t) => `${t}\n`)

const headingArb = fc
  .tuple(fc.integer({ min: 1, max: 6 }), inlineTextArb)
  .map(([level, t]) => `${'#'.repeat(level)} ${t}\n`)

const boldArb = inlineTextArb.map((t) => `A line with **${t}** emphasis.\n`)
const italicArb = inlineTextArb.map((t) => `A line with *${t}* emphasis.\n`)
const codeSpanArb = wordArb.map((w) => `A line with \`${w}\` code span.\n`)

const linkArb = fc
  .tuple(inlineTextArb, fc.constantFrom('https://example.com', 'https://a.test', '/internal'))
  .map(([label, href]) => `A [${label}](${href}) link.\n`)

const bulletListArb = fc
  .array(wordArb, { minLength: 1, maxLength: 4 })
  .map((items) => items.map((i) => `- ${i}`).join('\n') + '\n')

const orderedListArb = fc
  .array(wordArb, { minLength: 1, maxLength: 4 })
  .map((items) => items.map((i, n) => `${n + 1}. ${i}`).join('\n') + '\n')

const blockquoteArb = inlineTextArb.map((t) => `> ${t}\n`)

const fencedCodeArb = fc
  .tuple(fc.constantFrom('js', 'ts', 'bash', 'python'), wordArb)
  .map(([lang, w]) => ['```' + lang, `const ${w} = 1`, '```', ''].join('\n'))

const imageArb = inlineTextArb.map(
  (alt) => `![${alt}](/images/blog/hello-world.png)\n`
)

const blockArb = fc.oneof(
  paragraphArb,
  headingArb,
  boldArb,
  italicArb,
  codeSpanArb,
  linkArb,
  bulletListArb,
  orderedListArb,
  blockquoteArb,
  fencedCodeArb,
  imageArb
)

/** A document is several blocks joined by blank lines. */
const nonTableDocArb = fc
  .array(blockArb, { minLength: 1, maxLength: 6 })
  .map((blocks) => blocks.join('\n'))
  .filter((doc) => !containsValidGfmTable(doc))

function sampleInputs(): string[] {
  return fc.sample(nonTableDocArb, { numRuns: NUM_SAMPLES, seed: SEED })
}

async function buildFixtures(inputs: string[]): Promise<Fixture[]> {
  const fixtures: Fixture[] = []
  for (const input of inputs) {
    fixtures.push({ input, output: await processMarkdown(input) })
  }
  return fixtures
}

describe('preservation — property-based equality oracle (Property 2)', () => {
  it('reproduces the captured original output for random non-table Markdown', async () => {
    const inputs = sampleInputs()

    // First run (on UNFIXED code) captures the golden fixture. Subsequent runs
    // (including on FIXED code) must reproduce every stored output exactly.
    if (!fs.existsSync(FIXTURE_PATH)) {
      fs.mkdirSync(path.dirname(FIXTURE_PATH), { recursive: true })
      const fixtures = await buildFixtures(inputs)
      fs.writeFileSync(FIXTURE_PATH, JSON.stringify(fixtures, null, 2) + '\n', 'utf-8')
    }

    const golden: Fixture[] = JSON.parse(fs.readFileSync(FIXTURE_PATH, 'utf-8'))

    // The replayed inputs must match the stored inputs (seed is pinned).
    expect(inputs.length).toBe(golden.length)
    for (let i = 0; i < inputs.length; i++) {
      expect(inputs[i], `input ${i} should be reproducible from the pinned seed`).toBe(
        golden[i].input
      )
    }

    // Equality oracle: current pipeline output === captured original output.
    for (let i = 0; i < golden.length; i++) {
      const current = await processMarkdown(golden[i].input)
      expect(
        current,
        `non-table input #${i} should render identically to the captured original`
      ).toBe(golden[i].output)
    }
  })

  it('every generated property input is genuinely non-table', () => {
    for (const input of sampleInputs()) {
      expect(containsValidGfmTable(input)).toBe(false)
    }
  })
})
