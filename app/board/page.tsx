import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { cookies } from "next/headers";
import { auth } from "@/auth";
import { EventBoard } from "@/components/EventBoard";
import { ListenerProfileButton, type ListenerScorePreview } from "@/components/ListenerProfileButton";
import SupportButton from "@/components/SupportButton";
import {
  ANONYMOUS_SESSION_COOKIE_NAME,
  getAnonymousSessionIdFromCookieValue,
} from "@/lib/anonymous-session";
import { getAuthFeatureFlags } from "@/lib/auth-flags";
import { getPublicBoardSignals } from "@/lib/board-data";
import { pickInitialScores } from "@/lib/board-payload";
import { scoreDiscoveryEvents, type DiscoveryScore } from "@/lib/discovery";
import {
  listDiscoveryPreferenceSignals,
  listDiscoveryStates,
  listImplicitSignals,
  listSpotifyMatchCorrections,
} from "@/lib/discovery-memory";
import { getDateWindow, getUpcomingEvents } from "@/lib/events";
import { formatWindow } from "@/lib/format";
import { AVLGO_TOP_30_URL, getAvlgoTop30EventIds } from "@/lib/local-pulse";
import { DEFAULT_LISTENER_DISCOVERY_PREFERENCES } from "@/lib/listener-preferences";
import { getListenerDiscoveryPreferences } from "@/lib/listener-preferences-store";
import { listMusicConnections, listMusicProfileItems } from "@/lib/music";
import { getSavedKeys } from "@/lib/saved-items";
import { getCircleEventActivity } from "@/lib/social-activity";
import { getFollowedCuratorPicks } from "@/lib/curators";
import { SPOTIFY_LIMITED_BETA_CODE } from "@/lib/spotify-limited-access";

// Reads cookies/auth on render, so the route is per-request by nature (anonymous session tuning
// is server-rendered — Phase 14). Force dynamic so Next.js also skips the build-time render pass
// that would otherwise open DB connections during the build. The cost decoupling (PRD 51) lives
// in the data layer instead: event reads and the public signal maps are `unstable_cache`d and
// write-invalidated, and every viewer-scoped read short-circuits without a session identity — a
// cookieless view costs zero DB queries even though the render itself stays dynamic.
//
// `/` is a static front door (app/page.tsx); next.config.mjs rewrites known listeners and shared
// filter links from `/` to here, so only people who want the board pay for this render.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All upcoming shows — AVL Music Companion",
};

type BoardPageProps = {
  searchParams?: Promise<{
    spotify?: string;
  }>;
};

export default async function BoardPage({ searchParams }: BoardPageProps) {
  const params = await searchParams;
  const spotifyLimitedBetaNotice = params?.spotify === SPOTIFY_LIMITED_BETA_CODE;
  const events = await getUpcomingEvents();
  const eventIds = events.map((event) => event.id);
  const cookieStore = await cookies();
  const sessionId = getAnonymousSessionIdFromCookieValue(
    cookieStore.get(ANONYMOUS_SESSION_COOKIE_NAME)?.value
  );
  const features = getAuthFeatureFlags();
  const session = features.auth ? await auth().catch(() => null) : null;
  const user = session?.user?.id
    ? {
        email: session.user.email,
        id: session.user.id,
        image: session.user.image,
        name: session.user.name,
      }
    : null;
  const userId = user?.id ?? null;
  const [
    // Cached, viewer-independent payload (counts, shared-song summaries, curated-by, track
    // counts) — one shared entry, write-invalidated via the `event-signals` tag (PRD 51).
    publicSignals,
    musicConnections,
    musicProfileItems,
    discoveryStates,
    preferenceSignals,
    implicitSignals,
    spotifyMatchCorrections,
    listenerPreferences,
    avlgoTop30EventIds,
    savedKeys,
    circleActivityByEvent,
    followedCuratorPicksByEvent,
  ] =
    await Promise.all([
      getPublicBoardSignals(eventIds),
      userId ? listMusicConnections(userId) : Promise.resolve([]),
      userId ? listMusicProfileItems(userId) : Promise.resolve([]),
      listDiscoveryStates(eventIds, { sessionId, userId }),
      listDiscoveryPreferenceSignals({ sessionId, userId }),
      listImplicitSignals({ sessionId, userId }),
      listSpotifyMatchCorrections(eventIds, { sessionId, userId }),
      userId ? getListenerDiscoveryPreferences(userId) : Promise.resolve(undefined),
      getAvlgoTop30EventIds(events),
      userId ? getSavedKeys(userId) : Promise.resolve([]),
      // Batched one-query-per-page "your people" activity; empty for anonymous viewers (PRD 24 / C2).
      getCircleEventActivity(userId, eventIds),
      // Followed-curator picks feed the off-by-default socialCircle component (PRD 26 / C4); empty
      // for anonymous viewers and for curators the viewer doesn't follow.
      getFollowedCuratorPicks(userId, eventIds),
    ]);
  const { counts, sharedSongSummaries, curatedByEvent, artistTrackCounts } = publicSignals;
  const savedEventKeys = savedKeys
    .filter((key) => key.itemType === "event")
    .map((key) => key.itemKey);
  const savedFavorites = savedKeys
    .filter((key) => key.itemType === "venue" || key.itemType === "artist")
    .map((key) => ({ itemType: key.itemType as "venue" | "artist", itemKey: key.itemKey }));
  const activeListenerPreferences = listenerPreferences ?? DEFAULT_LISTENER_DISCOVERY_PREFERENCES;
  const discoveryScores = scoreDiscoveryEvents({
    connections: musicConnections,
    counts,
    events,
    implicitSignals,
    listenerPreferences: activeListenerPreferences,
    preferenceSignals,
    profileItems: musicProfileItems,
    savedFavorites,
    spotifyMatchCorrections,
    circleActivityByEvent,
    followedCuratorPicksByEvent,
  });
  const visibleEvents = events.filter((event) => !discoveryStates[event.id]?.removed);
  const hasTasteProfile =
    musicProfileItems.length > 0 &&
    musicConnections.some(
      (connection) =>
        connection.provider === "spotify" &&
        !connection.disconnectedAt &&
        !connection.tasteOptOutAt
    );
  const { start, end } = getDateWindow();
  const scorePreview = getScorePreview(visibleEvents, discoveryScores);

  return (
    <main className="sandbox-shell">
      <header className="sandbox-topbar">
        <Link className="sandbox-brand" href="/board">
          <Image src="/icon.png" alt="AVLmc logo" width={42} height={42} className="sandbox-brand-mark" />
          <div>
            <strong>AVLmc</strong>
            <small>Asheville Music Companion</small>
          </div>
        </Link>
        <div className="sandbox-topbar-actions">
          <div className="sandbox-identity-actions">
            <ListenerProfileButton
              features={features}
              hasTasteProfile={hasTasteProfile}
              initialPreferences={activeListenerPreferences}
              musicConnections={musicConnections}
              musicProfileItems={musicProfileItems}
              scorePreview={scorePreview}
              spotifyLimitedBetaNotice={spotifyLimitedBetaNotice}
              user={user}
            />
            <SupportButton />
          </div>
        </div>
      </header>

      {events.length === 0 ? (
        <section className="empty-state">
          <h2>No upcoming music events found</h2>
          <p>
            The board is ready, but the current AVLgo feed did not return music
            events inside the next 21 days.
          </p>
        </section>
      ) : (
        <EventBoard
          counts={counts}
          discoveryScores={pickInitialScores(
            visibleEvents,
            discoveryScores,
            hasTasteProfile ? "bestMatchScore" : "bestBetsScore"
          )}
          events={events}
          hasTasteProfile={hasTasteProfile}
          initialDiscoveryStates={discoveryStates}
          initialListenerPreferences={activeListenerPreferences}
          initialSavedEventKeys={savedEventKeys}
          initialSavedFavorites={savedFavorites}
          circleActivityByEvent={circleActivityByEvent}
          curatedByEvent={curatedByEvent}
          followedCuratorPicksByEvent={followedCuratorPicksByEvent}
          isSignedIn={Boolean(userId)}
          musicConnections={musicConnections}
          musicProfileItems={musicProfileItems}
          preferenceSignals={preferenceSignals}
          sharedSongSummaries={sharedSongSummaries}
          artistTrackCounts={artistTrackCounts}
          spotifyMatchCorrections={spotifyMatchCorrections}
          top30EventIds={avlgoTop30EventIds}
          top30SourceUrl={AVLGO_TOP_30_URL}
          windowLabel={formatWindow(start, end)}
        />
      )}
    </main>
  );
}

function getScorePreview(
  events: Awaited<ReturnType<typeof getUpcomingEvents>>,
  discoveryScores: Record<string, DiscoveryScore | undefined>
): ListenerScorePreview | null {
  const topEvent = [...events].sort((left, right) => {
    const leftScore = discoveryScores[left.id]?.bestMatchScore ?? discoveryScores[left.id]?.bestBetsScore ?? 0;
    const rightScore = discoveryScores[right.id]?.bestMatchScore ?? discoveryScores[right.id]?.bestBetsScore ?? 0;
    return rightScore - leftScore;
  })[0];

  if (!topEvent) {
    return null;
  }

  const score = discoveryScores[topEvent.id];

  if (!score) {
    return null;
  }

  return {
    components: score.components,
    eventTitle: topEvent.eventTitle,
    matchPercent: Math.max(70, Math.min(98, Math.round(70 + score.bestMatchScore / 3))),
    reasons: score.reasons.map((reason) => reason.label),
  };
}
