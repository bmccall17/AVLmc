import Link from "next/link";

/**
 * Deliberately tiny: past shows (lib/crawl-policy.ts) and unknown ids land here, mostly from
 * crawlers. No data reads and no board prefetch, unlike the global app/not-found.tsx.
 */
export default function EventNotFound() {
  return (
    <main className="shell not-found-shell">
      <p className="eyebrow">Show unavailable</p>
      <h1 className="not-found-title">This show isn&apos;t on the board.</h1>
      <p className="not-found-lede">
        It may have already happened, or the link may be out of date.
      </p>
      <div className="not-found-actions">
        <Link className="primary-action" href="/board" prefetch={false}>
          See upcoming shows
        </Link>
      </div>
    </main>
  );
}
