# Requirements Document

## Introduction

This document defines the requirements for a markdown-based blog system for Alberto Fortes' personal website. The blog uses markdown files stored in `data/blog/` as the single source of truth. Each file's name (without the `.md` extension) becomes the URL slug. Posts are parsed at build time using frontmatter metadata (title, subtitle, date, update, banner, tags) and rendered as static pages. The system integrates with the existing multi-language routing (`[lang]` segment) and the site's design system will be based in pages and componenets from /uses/ folder.

## Glossary

- **Blog_System**: The Next.js-based subsystem responsible for listing, routing, parsing, and rendering blog posts
- **Post_File**: A markdown file located in `data/blog/` containing YAML frontmatter and markdown body content
- **Frontmatter**: The YAML metadata block at the top of a Post_File delimited by `---` lines, containing fields: title, subtitle, date, update, banner, tags
- **Slug**: The filename of a Post_File without the `.md` extension, used as the URL path segment
- **Blog_List_Page**: The page at `/[lang]/blog` that displays a list of all published posts
- **Blog_Post_Page**: The page at `/[lang]/blog/[slug]` that displays the full content of a single post
- **Markdown_Parser**: The module responsible for reading Post_Files, extracting Frontmatter, and converting markdown body to HTML
- **Router**: The Next.js App Router responsible for URL-based navigation and dynamic route resolution

## Requirements

### Requirement 1: Post File Storage and Structure

**User Story:** As the site owner, I want blog posts stored as markdown files in a dedicated directory, so that I can author and manage content using plain text files.

#### Acceptance Criteria

1. THE Blog_System SHALL read Post_Files exclusively from the `data/blog/` directory at the project root, scanning only the top level (no recursive subdirectory traversal)
2. THE Blog_System SHALL recognize only files with the `.md` extension as valid Post_Files
3. WHEN a Post_File is read, THE Markdown_Parser SHALL extract the Frontmatter block delimited by the first opening `---` on line 1 and the next `---` on a subsequent line, and treat all content after the closing `---` as the Post body in Markdown format
4. THE Frontmatter SHALL support the following fields: `title` (string, required, maximum 150 characters), `subtitle` (string, optional, maximum 300 characters), `date` (ISO 8601 date string YYYY-MM-DD, required), `update` (ISO 8601 date string YYYY-MM-DD, optional), `banner` (string path to image, optional), `tags` (array of strings, optional, maximum 10 tags)
5. IF a Post_File is missing the required `title` field, THEN THE Markdown_Parser SHALL exclude that file from the blog and log a warning identifying the filename at build time
6. IF a Post_File is missing the required `date` field, THEN THE Markdown_Parser SHALL exclude that file from the blog and log a warning identifying the filename at build time
7. IF a Post_File does not contain a valid Frontmatter block (missing opening `---` on line 1 or missing closing `---`), THEN THE Markdown_Parser SHALL exclude that file from the blog and log a warning identifying the filename at build time
8. WHEN a Post_File is successfully parsed, THE Blog_System SHALL derive the Post URL slug from the filename by removing the `.md` extension and using the remaining filename string as-is
9. IF the `data/blog/` directory does not exist at build time, THEN THE Blog_System SHALL fail the build with an error message indicating the missing directory path

### Requirement 2: URL Routing and Slug Resolution

**User Story:** As a visitor, I want blog post URLs to use the markdown filename as the path, so that URLs are predictable and human-readable.

#### Acceptance Criteria

1. THE Router SHALL map each Post_File to the URL path `/[lang]/blog/[slug]` where `[slug]` is the Post_File filename without the `.md` extension, preserving the original filename casing as the canonical slug
2. WHEN a visitor navigates to `/[lang]/blog/[slug]`, THE Router SHALL perform a case-sensitive match against Post_File filenames (without `.md` extension) and resolve the corresponding Post_File from `data/blog/`
3. IF no Post_File exists with a filename (minus `.md` extension) that case-sensitively matches the requested slug, THEN THE Router SHALL respond with a 404 Not Found page
4. THE Blog_System SHALL generate static parameters for all Post_Files that contain valid YAML frontmatter with at minimum a `title` and `date` field, so that blog post pages are statically generated at build time
5. THE Router SHALL serve blog posts under the default locale (Spanish) without a locale prefix in the URL path (e.g., `/blog/my-post`) and under non-default locales with the locale prefix (e.g., `/en/blog/my-post`), consistent with the existing `[lang]` segment routing convention
6. IF a Post_File filename contains non-ASCII characters, THEN THE Router SHALL use the filename as-is for the slug (URL-encoded by the browser) and resolve the file by decoding the URL path segment back to the original filename

### Requirement 3: Blog List Page

**User Story:** As a visitor, I want to see a list of all blog posts sorted by date, so that I can browse available content and find articles that interest me.

#### Acceptance Criteria

1. WHEN a visitor navigates to `/[lang]/blog`, THE Blog_List_Page SHALL display all valid Post_Files as a single, non-paginated list
2. THE Blog_List_Page SHALL sort posts in descending chronological order by the `date` Frontmatter field (most recent first); IF two or more posts share the same `date` value, THEN THE Blog_List_Page SHALL sort those posts alphabetically by title in ascending order
3. THE Blog_List_Page SHALL display for each post: the title (as a link to the post), the subtitle (when present), the publication date formatted using the locale's long date style (e.g., "24 de abril de 2021" for Spanish, "April 24, 2021" for English), and the list of tags (when present)
4. WHEN a visitor clicks on a post entry in the list, THE Blog_List_Page SHALL navigate to the corresponding Blog_Post_Page at `/[lang]/blog/[slug]`
5. IF no valid Post_Files exist in `data/blog/`, THEN THE Blog_List_Page SHALL display a localized informational message indicating that no posts are available, without rendering an error state or blank page
6. THE Blog_List_Page SHALL render each post entry as an accessible interactive element containing at minimum one anchor link to the corresponding Blog_Post_Page

### Requirement 4: Blog Post Page Rendering

**User Story:** As a visitor, I want to read a full blog post with properly formatted content, so that I can consume articles with headings, code blocks, links, and images rendered correctly.

#### Acceptance Criteria

1. WHEN a visitor navigates to `/[lang]/blog/[slug]`, THE Blog_Post_Page SHALL render the post title from the Frontmatter as an `<h1>` page heading
2. IF the Frontmatter `subtitle` field is present and non-empty, THEN THE Blog_Post_Page SHALL render the subtitle as a secondary heading or paragraph immediately after the title
3. THE Blog_Post_Page SHALL display the publication date formatted as a long date string according to the active locale (e.g., "7 de mayo de 2019" for `es`, "May 7, 2019" for `en`)
4. IF the Frontmatter `update` field value differs from the `date` field value, THEN THE Blog_Post_Page SHALL display the update date formatted as a long date string according to the active locale, in addition to the publication date
5. THE Blog_Post_Page SHALL render the markdown body content as HTML, supporting: headings (h2-h6), paragraphs, bold and italic text, links, images, unordered and ordered lists, blockquotes, inline code, and fenced code blocks with syntax highlighting
6. IF the Frontmatter `tags` array is present and contains at least one tag, THEN THE Blog_Post_Page SHALL display each tag as a visible label
7. IF the Frontmatter `banner` field is present and non-empty, THEN THE Blog_Post_Page SHALL render the banner as an image element with the post title used as alternative text
8. IF no post matches the given `[slug]` parameter, THEN THE Blog_Post_Page SHALL return a 404 Not Found response

### Requirement 5: SEO Metadata for Blog Pages

**User Story:** As the site owner, I want each blog post to have proper metadata for search engines, so that posts are correctly indexed and display rich snippets in search results.

#### Acceptance Criteria

1. WHEN a Blog_Post_Page is rendered, THE Blog_System SHALL set the page title to the format "{post `title` Frontmatter value} | {site name from dictionary}", truncated to a maximum of 70 characters
2. IF a Blog_Post_Page has a `subtitle` Frontmatter value, THEN THE Blog_System SHALL set the meta description to that `subtitle` value, truncated to a maximum of 160 characters
3. IF a Blog_Post_Page does not have a `subtitle` Frontmatter value, THEN THE Blog_System SHALL omit the meta description tag
4. THE Blog_System SHALL include a canonical link element with the absolute URL of the current blog post in its active locale
5. THE Blog_System SHALL include hreflang alternate link elements for "es", "en", and "x-default" on every Blog_Post_Page and Blog_List_Page
6. WHEN a Blog_Post_Page is rendered, THE Blog_System SHALL generate Open Graph meta tags using the following Frontmatter mappings: og:title from `title`, og:description from `subtitle`, og:image from `banner` as an absolute URL, og:type set to "article", and og:url set to the canonical URL of the post
7. IF a Blog_Post_Page does not have a `banner` Frontmatter value, THEN THE Blog_System SHALL omit the og:image meta tag
8. WHEN the Blog_List_Page is rendered, THE Blog_System SHALL set the page title and description from the dictionary translation file for the active locale
9. WHEN the Blog_List_Page is rendered, THE Blog_System SHALL generate Open Graph meta tags with og:title and og:description from the dictionary translation file, og:type set to "website", and og:url set to the canonical URL of the blog list page

### Requirement 6: Static Generation and Performance

**User Story:** As a visitor, I want blog pages to load quickly, so that I can read content without waiting for server processing.

#### Acceptance Criteria

1. THE Blog_System SHALL statically generate all Blog_Post_Pages at build time using Next.js static generation, producing pre-rendered HTML files that require no server-side processing at request time
2. THE Blog_System SHALL statically generate the Blog_List_Page at build time, producing a pre-rendered HTML file that includes all published posts
3. THE Blog_System SHALL parse all Post_Files and extract Frontmatter at build time, not at request time, for statically generated pages
4. WHEN a new Post_File is added to `data/blog/`, THE Blog_System SHALL include the new post in the next build output without requiring code changes
5. WHEN a statically generated Blog_Post_Page is requested, THE Blog_System SHALL serve the pre-rendered HTML without executing server-side data fetching for the post content

### Requirement 7: Markdown Parsing and Rendering

**User Story:** As the site owner, I want markdown content to be parsed accurately and rendered as semantic HTML, so that posts display correctly and are accessible.

#### Acceptance Criteria

1. THE Markdown_Parser SHALL convert the markdown body of a Post_File to semantic HTML elements, mapping headings (`#` through `######`) to `<h1>` through `<h6>`, paragraphs to `<p>`, unordered lists to `<ul>/<li>`, ordered lists to `<ol>/<li>`, blockquotes to `<blockquote>`, inline code to `<code>`, bold to `<strong>`, and italic to `<em>`
2. THE Markdown_Parser SHALL render fenced code blocks with a language identifier (e.g., ```javascript) as a `<pre><code>` element with the language name preserved as a CSS class (e.g., `class="language-javascript"`) for syntax highlighting
3. WHEN alt text is provided in the markdown image syntax (`![alt](src)`), THE Markdown_Parser SHALL render the image as an `<img>` element with the `alt` attribute set to the provided text
4. IF an image in the markdown body has no alt text (e.g., `![](src)`), THEN THE Markdown_Parser SHALL render the image with an empty `alt` attribute (`alt=""`) to maintain accessibility compliance
5. THE Markdown_Parser SHALL render links with their href attributes preserved, opening external links (links whose domain differs from the site's own domain) with `target="_blank"` and `rel="noopener noreferrer"`, and rendering internal links without those attributes
6. IF the markdown body contains invalid or malformed syntax, THEN THE Markdown_Parser SHALL render the malformed block-level section as plain text without causing a page-level rendering error or blank page
7. THE Markdown_Parser SHALL, for all valid Post_Files, produce rendered HTML output that contains all visible text content present in the markdown body (excluding frontmatter delimiters, markdown syntax characters, and HTML tags), preserving content completeness

