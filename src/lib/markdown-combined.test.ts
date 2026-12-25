import { describe, it, expect } from 'vitest'
import { processMarkdown } from './blog'

// Task 4 checkpoint: a single post that combines a GFM table, a highlighted
// fenced code block, and an external link must render all three correctly in a
// single pass through processMarkdown.
//   - table   -> rendered as <table> with thead/tbody/tr/th/td (Req 2.1)
//   - code    -> Prism highlighting + line numbers preserved (Req 3.1)
//   - link    -> target=_blank and rel=noopener noreferrer preserved (Req 3.2)
describe('combined rendering — table + code block + external link (single pass)', () => {
  const input = [
    '| Name | Role |',
    '| :--- | ---: |',
    '| Ada  | Dev  |',
    '',
    '```js',
    'const x = 1',
    'console.log(x)',
    '```',
    '',
    'See [example](https://example.com) for details.',
    '',
  ].join('\n')

  it('renders the GFM table as an HTML <table> (Req 2.1, 2.2)', async () => {
    const html = await processMarkdown(input)
    expect(html).toMatch(/<table>/)
    expect(html).toMatch(/<thead>/)
    expect(html).toMatch(/<tbody>/)
    expect(html).toMatch(/<th[\s>]/)
    expect(html).toMatch(/<td[\s>]/)
    expect(html).toContain('Ada')
    // Alignment from the delimiter row (:--- left, ---: right) is applied.
    expect(html).toMatch(/align="left"|text-align:\s*left/)
    expect(html).toMatch(/align="right"|text-align:\s*right/)
  })

  it('keeps Prism highlighting and line numbers on the code block (Req 3.1)', async () => {
    const html = await processMarkdown(input)
    expect(html).toMatch(/language-js/)
    expect(html).toMatch(/line-number/)
  })

  it('keeps target=_blank and rel=noopener noreferrer on the external link (Req 3.2)', async () => {
    const html = await processMarkdown(input)
    expect(html).toMatch(/target="_blank"/)
    expect(html).toMatch(/rel="noopener noreferrer"/)
  })

  it('renders all three in one pass without losing any', async () => {
    const html = await processMarkdown(input)
    expect(html).toMatch(/<table>/)
    expect(html).toMatch(/language-js/)
    expect(html).toMatch(/target="_blank"/)
  })
})
