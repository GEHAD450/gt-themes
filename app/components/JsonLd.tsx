import { ldText } from '@/lib/seo';

/** Structured data for search engines (schema.org), one `<script type="application/ld+json">` per item. */
export function JsonLd({ items }: { items: object[] }) {
  return (
    <>
      {items.map((item, index) => (
        <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldText(item) }} />
      ))}
    </>
  );
}
