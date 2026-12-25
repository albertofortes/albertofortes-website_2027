import { describe, it, expect } from 'vitest'
import fc from 'fast-check'
import { processMarkdown } from './blog'

/**
 * Bug condition exploration test for GFM table rendering.
 *
 * Property 1: Bug Condition - GFM Tables Render as HTML Tables
 * Validates: Requirements 1.1, 1.2, 2.1, 2.2
 *
 * These assertions encode the EXPECTED (fixed) behavior. On the UNFIXED code
 * (where `remark-gfm` is absent from the pipeline in src/lib/blog.ts), the
 * positive table-rendering assertions are EXPECTED TO FAIL: the pipe-and-dash
 * source survives as paragraph/text and no <table> element is produced. That
 * failure confirms the bug exists.
 *
 * The negative guard case (pipes in prose/inline code with no delimiter row)
 * must NOT produce a <table> and passes on both unfixed and fixed code.
 */

// --- Helpers -----------------------------------------------------------------

/**
 * containsValidGfmTable: true when the input has a header row, a delimiter row
 * of dashes (optionally with alignment colons), at least one data row, all
 * using pipe `|` separators.
 */
function containsValidGfmTable(input: string): boolean {
  const lines = input.split('\n')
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

/** outputContainsTableElements: true when html has a full <table> structure. */
function outputContainsTableElements(html: string): boolean {
  return (
    /<table[\s>]/.test(html) &&
    /<thead[\s>]/.test(html) &&
    /<tbody[\s>]/.test(html) &&
    /<tr[\s>]/.test(html) &&
    /<th[\s>]/.test(html) &&
    /<td[\s>]/.test(html)
  )
}

function assertRendersAsTable(html: string) {
  expect(html, 'output should contain a <table> element').toMatch(/<table[\s>]/)
  expect(html, 'output should contain a <thead> element').toMatch(/<thead[\s>]/)
  expect(html, 'output should contain a <tbody> element').toMatch(/<tbody[\s>]/)
  expect(html, 'output should contain a <tr> element').toMatch(/<tr[\s>]/)
  expect(html, 'output should contain a <th> element').toMatch(/<th[\s>]/)
  expect(html, 'output should contain a <td> element').toMatch(/<td[\s>]/)
}

// --- Generators --------------------------------------------------------------

type Alignment = 'none' | 'left' | 'center' | 'right'

const delimiterForAlignment: Record<Alignment, string> = {
  none: '---',
  left: ':---',
  center: ':---:',
  right: '---:',
}

/** CSS text-align value remark-gfm / remark-rehype applies per alignment. */
const cssForAlignment: Record<Alignment, string | null> = {
  none: null,
  left: 'left',
  center: 'center',
  right: 'right',
}

/** Build a well-formed GFM table from column alignments and data rows. */
function buildTable(alignments: Alignment[], rows: string[][]): string {
  const colCount = alignments.length
  const header = `| ${alignments.map((_, c) => `H${c + 1}`).join(' | ')} |`
  const delimiter = `| ${alignments.map((a) => delimiterForAlignment[a]).join(' | ')} |`
  const body = rows
    .map((row) => {
      const cells = Array.from({ length: colCount }, (_, c) => row[c] ?? `c${c}`)
      return `| ${cells.join(' | ')} |`
    })
    .join('\n')
  return `${header}\n${delimiter}\n${body}\n`
}

const alignmentArb: fc.Arbitrary<Alignment> = fc.constantFrom(
  'none',
  'left',
  'center',
  'right'
)

// Simple cell text: letters/digits/spaces, non-empty, no pipes or newlines.
const cellArb = fc
  .stringMatching(/^[A-Za-z0-9][A-Za-z0-9 ]{0,7}$/)
  .filter((s) => s.trim().length > 0)

const tableArb = fc
  .record({
    alignments: fc.array(alignmentArb, { minLength: 1, maxLength: 4 }),
    rows: fc.array(fc.array(cellArb, { minLength: 1, maxLength: 4 }), {
      minLength: 1,
      maxLength: 4,
    }),
  })
  .map(({ alignments, rows }) => ({
    alignments,
    markdown: buildTable(
      alignments,
      rows.map((r) => alignments.map((_, c) => r[c] ?? `c${c}`))
    ),
  }))

// --- Deterministic pinned cases ---------------------------------------------

const PINNED = {
  basic: ['| Name | Role |', '| ---- | ---- |', '| Ada  | Dev  |', ''].join(
    '\n'
  ),
  multiRow: [
    '| Name | Role |',
    '| ---- | ---- |',
    '| Ada  | Dev  |',
    '| Lin  | Ops  |',
    '| Mae  | QA   |',
    '',
  ].join('\n'),
  aligned: [
    '| Left | Center | Right |',
    '| :--- | :----: | ----: |',
    '| a    | b      | c     |',
    '',
  ].join('\n'),
}

// --- Tests -------------------------------------------------------------------

describe('markdown table rendering — bug condition exploration (Property 1)', () => {
  it('pinned: basic 2-column table renders as an HTML <table>', async () => {
    expect(containsValidGfmTable(PINNED.basic)).toBe(true)
    const html = await processMarkdown(PINNED.basic)
    assertRendersAsTable(html)
    // Header cell content lands in a <th>, data content in a <td>.
    expect(html).toMatch(/<th[\s>][\s\S]*?Name[\s\S]*?<\/th>/)
    expect(html).toMatch(/<td[\s>][\s\S]*?Ada[\s\S]*?<\/td>/)
  })

  it('pinned: multi-row table produces one header row and multiple body rows', async () => {
    expect(containsValidGfmTable(PINNED.multiRow)).toBe(true)
    const html = await processMarkdown(PINNED.multiRow)
    assertRendersAsTable(html)

    const theadMatch = html.match(/<thead[\s\S]*?<\/thead>/)
    expect(theadMatch, 'a <thead> block should exist').not.toBeNull()
    const headerRows = (theadMatch![0].match(/<tr[\s>]/g) ?? []).length
    expect(headerRows).toBe(1)

    const tbodyMatch = html.match(/<tbody[\s\S]*?<\/tbody>/)
    expect(tbodyMatch, 'a <tbody> block should exist').not.toBeNull()
    const bodyRows = (tbodyMatch![0].match(/<tr[\s>]/g) ?? []).length
    expect(bodyRows).toBe(3)
  })

  it('pinned: aligned table applies left/center/right alignment to cells', async () => {
    expect(containsValidGfmTable(PINNED.aligned)).toBe(true)
    const html = await processMarkdown(PINNED.aligned)
    assertRendersAsTable(html)
    expect(html, 'left alignment should be applied').toMatch(
      /align="left"/i
    )
    expect(html, 'center alignment should be applied').toMatch(
      /align="center"/i
    )
    expect(html, 'right alignment should be applied').toMatch(
      /align="right"/i
    )
  })

  it('property: any well-formed GFM table renders as a <table> with alignment applied', async () => {
    await fc.assert(
      fc.asyncProperty(tableArb, async ({ alignments, markdown }) => {
        // Precondition: input genuinely satisfies the bug condition's table predicate.
        fc.pre(containsValidGfmTable(markdown))

        const html = await processMarkdown(markdown)

        // Expected (fixed) behavior: full table structure is present.
        expect(outputContainsTableElements(html)).toBe(true)

        // Alignment from the delimiter row is applied to the rendered cells.
        for (const a of alignments) {
          const css = cssForAlignment[a]
          if (css !== null) {
            expect(
              new RegExp(`align="${css}"`, 'i').test(html),
              `expected align="${css}" for an aligned column`
            ).toBe(true)
          }
        }
      }),
      { numRuns: 50 }
    )
  })
})

describe('markdown table rendering — negative guard (passes on unfixed and fixed code)', () => {
  it('pipes inside inline code do not produce a <table>', async () => {
    const input = 'A paragraph mentioning `a | b` inline code.\n'
    expect(containsValidGfmTable(input)).toBe(false)
    const html = await processMarkdown(input)
    expect(html).not.toMatch(/<table[\s>]/)
  })

  it('pipes in prose with no delimiter row do not produce a <table>', async () => {
    const input = 'One | two | three are separated by pipes but this is prose.\n'
    expect(containsValidGfmTable(input)).toBe(false)
    const html = await processMarkdown(input)
    expect(html).not.toMatch(/<table[\s>]/)
  })
})
