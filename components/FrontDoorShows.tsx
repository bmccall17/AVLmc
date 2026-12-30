"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { EventImage } from "@/components/EventImage";
import { formatLongDate } from "@/lib/format";
import { pickVisibleShows, type FrontDoorShow } from "@/lib/front-door";

/** The static page can be hours old, so drop shows that have started once we know the real time. */
export function FrontDoorShows({ shows }: { shows: FrontDoorShow[] }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => setNow(Date.now()), []);

  return (
    <div className="sandbox-layout">
      {pickVisibleShows(shows, now).map((show) => (
        <Link
          className="sandbox-event-card front-door-card"
          href={`/event/${encodeURIComponent(show.id)}`}
          key={show.id}
          prefetch={false}
        >
          <EventImage className="front-door-art" fallbackLabel="" src={show.imageUrl} />
          <div className="sandbox-card-body">
            <p className="card-kicker">{show.venueName}</p>
            <h3>{show.eventTitle}</h3>
            <p className="event-meta">
              {formatLongDate(show.eventDate)} · {show.eventTime ?? "Time TBA"}
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}
