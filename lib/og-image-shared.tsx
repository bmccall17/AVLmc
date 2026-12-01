import React from "react";
import { ImageResponse } from "next/og";
import type { EventRecord } from "@/lib/events";
import { formatLongDate } from "@/lib/format";

export const OG_IMAGE_SIZE = { width: 1200, height: 630 };
export const OG_IMAGE_CONTENT_TYPE = "image/png";

type OgEventData = Pick<
  EventRecord,
  "eventTitle" | "artistName" | "venueName" | "eventDate" | "eventTime" | "imageUrl" | "tags" | "source"
>;

// Load a single font weight once per warm instance (Fluid reuses instances) — Satori synthesizes
// the other weights. A failed fetch isn't cached, so the next render retries; on failure we
// render without the custom font rather than crash the function.
let ogFontPromise: Promise<ArrayBuffer | null> | null = null;

function loadOgFont(): Promise<ArrayBuffer | null> {
  if (!ogFontPromise) {
    ogFontPromise = fetch(
      "https://fonts.gstatic.com/s/inter/v18/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuFuYMZhrib2Bg-4.ttf",
      { signal: AbortSignal.timeout(5000) }
    )
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .catch(() => null)
      .then((data) => {
        if (!data) ogFontPromise = null;
        return data;
      });
  }
  return ogFontPromise;
}

export async function renderOgImage(event: OgEventData) {
  const fontData = await loadOgFont();
  const formattedDate = formatLongDate(event.eventDate);
  const time = event.eventTime ?? "Time TBA";


  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#0A0A0A",
          fontFamily: "Inter, sans-serif",
          color: "#ffffff",
          position: "relative",
          overflow: "hidden",
        }}
      >


        {/* Show image section */}
        <div
          style={{
            width: "500px",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            borderRight: "1px solid rgba(255, 255, 255, 0.16)",
          }}
        >
          {event.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- Satori ImageResponse requires raw img; alt is not rendered in OG images
            <img
              src={event.imageUrl}
              alt={event.eventTitle}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          ) : (
            <div
              style={{
                width: "100%",
                height: "100%",
                background:
                  "linear-gradient(135deg, rgba(8, 127, 140, 0.88), rgba(17, 32, 28, 0.92))",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "64px",
                fontWeight: 900,
                textTransform: "uppercase" as const,
                letterSpacing: "0.08em",
                textAlign: "center" as const,
                padding: "32px",
                lineHeight: 1.1,
              }}
            >
              {event.eventTitle.length > 40
                ? event.eventTitle.slice(0, 37) + "…"
                : event.eventTitle}
            </div>
          )}
        </div>

        {/* Text content section */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            padding: "40px 40px",
            minWidth: 0,
          }}
        >
          {/* Top portion: Venue and Title */}
          <div style={{ display: "flex", flexDirection: "column", marginBottom: "auto" }}>
            <div
              style={{
                display: "flex",
                fontSize: "18px",
                fontWeight: 900,
                color: "#087f8c",
                textTransform: "uppercase" as const,
                letterSpacing: "0.1em",
                marginBottom: "12px",
              }}
            >
              {event.venueName}
            </div>

            <div
              style={{
                display: "flex",
                fontSize: event.eventTitle.length > 50 ? "40px" : "48px",
                fontWeight: 900,
                lineHeight: 1.05,
                letterSpacing: "-0.02em",
                marginBottom: "16px",
                color: "#ffffff",
              }}
            >
              {event.eventTitle.length > 80
                ? event.eventTitle.slice(0, 77) + "…"
                : event.eventTitle}
            </div>
          </div>

          {/* Bottom portion: 2x2 grid + Branding */}
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", width: "100%" }}>
            {/* Row 1: Date & Time */}
            <div style={{ display: "flex", gap: "12px", width: "100%" }}>
              <div style={{ display: "flex", flexDirection: "column", flex: 1, background: "rgba(255, 255, 255, 0.04)", border: "1px solid rgba(255, 255, 255, 0.1)", borderRadius: "8px", padding: "16px" }}>
                <div style={{ fontSize: "12px", fontWeight: 900, color: "#087f8c", textTransform: "uppercase" as const, letterSpacing: "0.1em", marginBottom: "8px" }}>
                  DATE
                </div>
                <div style={{ fontSize: "16px", fontWeight: 400, color: "#fafafa" }}>
                  {formattedDate}
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", flex: 1, background: "rgba(255, 255, 255, 0.04)", border: "1px solid rgba(255, 255, 255, 0.1)", borderRadius: "8px", padding: "16px" }}>
                <div style={{ fontSize: "12px", fontWeight: 900, color: "#087f8c", textTransform: "uppercase" as const, letterSpacing: "0.1em", marginBottom: "8px" }}>
                  TIME
                </div>
                <div style={{ fontSize: "16px", fontWeight: 400, color: "#fafafa" }}>
                  {time}
                </div>
              </div>
            </div>

            {/* Row 2: Artist & Source */}
            <div style={{ display: "flex", gap: "12px", width: "100%" }}>
              <div style={{ display: "flex", flexDirection: "column", flex: 1, background: "rgba(255, 255, 255, 0.04)", border: "1px solid rgba(255, 255, 255, 0.1)", borderRadius: "8px", padding: "16px" }}>
                <div style={{ fontSize: "12px", fontWeight: 900, color: "#087f8c", textTransform: "uppercase" as const, letterSpacing: "0.1em", marginBottom: "8px" }}>
                  ARTIST
                </div>
                <div style={{ fontSize: "16px", fontWeight: 400, color: "#fafafa" }}>
                  {event.artistName.length > 30 ? event.artistName.slice(0, 27) + "…" : event.artistName}
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", flex: 1, background: "rgba(255, 255, 255, 0.04)", border: "1px solid rgba(255, 255, 255, 0.1)", borderRadius: "8px", padding: "16px" }}>
                <div style={{ fontSize: "12px", fontWeight: 900, color: "#087f8c", textTransform: "uppercase" as const, letterSpacing: "0.1em", marginBottom: "8px" }}>
                  SOURCE
                </div>
                <div style={{ fontSize: "16px", fontWeight: 400, color: "#fafafa" }}>
                  {event.source.length > 30 ? event.source.slice(0, 27) + "…" : event.source}
                </div>
              </div>
            </div>

            {/* Branding replacing the button */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(8, 127, 140, 0.12)",
                border: "1px solid rgba(8, 127, 140, 0.3)",
                borderRadius: "999px",
                padding: "16px",
                marginTop: "4px",
                width: "100%",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  background: "#087f8c",
                  borderRadius: "6px",
                  padding: "4px 10px",
                  fontWeight: 900,
                  marginRight: "14px",
                  color: "white",
                  fontSize: "20px",
                }}
              >
                AVLmc
              </div>
              <div style={{ display: "flex", fontSize: "20px", fontWeight: 800, color: "#ffffff", letterSpacing: "0.02em" }}>
                Asheville Music Companion
              </div>
            </div>
          </div>
        </div>

        {/* Top-right teal accent line */}
        <div
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            width: "200px",
            height: "3px",
            background: "linear-gradient(90deg, transparent, #087f8c)",
            display: "flex",
          }}
        />
      </div>
    ),
    {
      ...OG_IMAGE_SIZE,
      fonts: fontData
        ? [
            {
              name: "Inter",
              data: fontData,
              style: "normal" as const,
              weight: 700,
            },
          ]
        : [],
    }
  );
}
