# Vercel usage benchmark

Baseline for judging the December 2026 usage fixes. Source: Vercel dashboard for the `avlmc`
project (Hobby), captured December 30, 2026. Weekly figures are read off the bar charts, so they
are approximate; totals are as displayed.

## Transfer, Sep 30 to Dec 30, 2026

| | Total | Incoming | Outgoing | Shown allowance |
|---|---|---|---|---|
| Fast Data Transfer | 3 GB | 44.26 MB | 2.96 GB | 100 GB |
| Fast Origin Transfer | 3.33 GB | 13.82 MB | 3.31 GB | 10 GB |

| Week of | Fast Data Transfer | Fast Origin Transfer |
|---|---|---|
| Sep 28 | ~305 MB | ~290 MB |
| Oct 5 | ~265 MB | ~245 MB |
| Oct 12 | ~180 MB | ~165 MB |
| Oct 19 | ~305 MB | ~325 MB |
| Oct 26 | ~160 MB | ~165 MB |
| Nov 2 | ~300 MB | ~350 MB |
| **Nov 9** | **~565 MB** | **~735 MB** |
| Nov 16 | ~530 MB | ~625 MB |
| Nov 23 | ~380 MB | ~425 MB |
| Nov 30 to Dec 27 | 0 (account paused) | 0 (account paused) |

## Functions, production, last 12 hours on Dec 30, 2026

| Metric | Average | P75 | P95 |
|---|---|---|---|
| Active CPU per invocation | 393 ms | 432 ms | 474 ms |
| Memory | 234 MB | 238 MB | 239 MB |
| CPU throttle | 5.4% | 7.7% | 9.2% |

- Invocations: 160 (error rate 0%, timeouts 0%).
- Starts: 56.9% cold, 41.9% hot, 1.3% prewarmed.
- `/event/[id]`: 78 invocations, 25 s Active CPU (~320 ms each).
- Implied total: 160 x 393 ms, about 63 s per 12 hours, or roughly 1 CPU-hour per 30 days.
- The Time to First Byte panel was Vercel demo data, so it is not recorded.
- This window mostly predates commit `97818d3` (past events return a small 404), deployed that
  morning.

## What to compare

Changes shipped Dec 30, 2026: small 404s for past events, a static front door at `/`, and a lighter
board. Compare the same 12-hour panel, and the first full weeks of January, with the numbers above:

- `/event/[id]` CPU per invocation, and total invocations.
- `/` should no longer appear as a function route except for hourly rebuilds; `/board` replaces it.
- Weekly Fast Origin Transfer against the ~165 to 350 MB October range.
