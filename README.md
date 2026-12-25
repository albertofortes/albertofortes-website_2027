This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.


## Typography font size system

### base font

- Extra Small (XS): 12px (0.75rem) – For captions, helper text.
- Small (S): 14px (0.875rem) – For metadata, fine print, tags.
- Base / Body (M): 16px (1rem) – Standard paragraph text. Do not go smaller for long-form reading.
- Large (L): 18px (1.125rem) – Lead paragraphs or emphasized text.
- Extra Large (XL): 20px (1.25rem) – Large body sections or minor

### headings

- H6 (Subtitle): 20px (1.25rem)
- H5: 24px (1.5rem)
- H4: 28px (1.75rem)
- H3: 32px (2rem)
- H2: 40px (2.5rem)
- H1: 48px (3rem) Display 
- (XXL): 64px (4rem) – For landing page hero sections.

### line heights

- Headings: 1.1 to 1.25 (Tight to keep large text visually grouped)Body 
- Text: 1.4 to 1.5 (Provides breathing room for sentences)
- Small Text / Captions: 1.35

### Responsive Fluid Scaling

```
font-size: clamp(minimum-size, calculated-viewport-size, maximum-size);
```

More info at: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/clamp

## Inspiration

- https://juanmora.co/index.html
- https://theoutline.com/
- https://prismic.io/blog/css-background-effects