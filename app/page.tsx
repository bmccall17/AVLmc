import Image from "next/image";
import Link from "next/link";
import { FrontDoorShows } from "@/components/FrontDoorShows";
import { getUpcomingEvents } from "@/lib/events";
import { FRONT_DOOR_CANDIDATES, toFrontDoorShow, type FrontDoorShow } from "@/lib/front-door";

// Static on purpose: the CDN serves this without running a function, so crawlers and drive-by hits
// cost nothing. Do not read cookies, headers, or searchParams here. Rebuilt at most hourly, and
// when the AVLgo sync revalidates the `events` tag. The full board lives at /board.
export const revalidate = 3600;

export default async function FrontDoorPage() {
  const shows = await loadShows();

  return (
    <main className="sandbox-shell front-door">
      <header className="sandbox-topbar">
        <div className="sandbox-brand">
          <Image src="/icon.png" alt="AVLmc logo" width={42} height={42} className="sandbox-brand-mark" />
          <div>
            <strong>AVLmc</strong>
            <small>Asheville Music Companion</small>
          </div>
        </div>
        <Link className="ghost-control" href="/auth/signin?callbackUrl=%2Fboard" prefetch={false}>
          Sign in
        </Link>
      </header>

      <section className="sandbox-header front-door-hero">
        <p className="eyebrow">Live music in Asheville</p>
        <h1>Find your next show.</h1>
        <p className="lede">
          Every upcoming show we can find for the next three weeks, ranked by local buzz and your taste.
        </p>
        <Link className="primary-action" href="/board" prefetch={false}>
          Open the full board
        </Link>
      </section>

      {shows.length > 0 ? (
        <section aria-labelledby="front-door-shows">
          <h2 className="front-door-heading" id="front-door-shows">
            Coming up
          </h2>
          <FrontDoorShows shows={shows} />
        </section>
      ) : null}
    </main>
  );
}

async function loadShows(): Promise<FrontDoorShow[]> {
  try {
    return (await getUpcomingEvents()).slice(0, FRONT_DOOR_CANDIDATES).map(toFrontDoorShow);
  } catch (error) {
    // A database blip must not fail a deploy. At runtime, rethrow so the CDN keeps the last good page.
    if (process.env.NEXT_PHASE === "phase-production-build") {
      return [];
    }
    throw error;
  }
}
