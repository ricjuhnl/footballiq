export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server';
import { getOdds, getScores, parseEventOdds, buildRecentResults, hashId } from '@/lib/odds-api';
import { FD_COMPETITION_CODES, getRecentResults } from '@/lib/football-data';
import { generatePrediction } from '@/lib/predictions';
import { LEAGUES } from '@/lib/constants';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ leagueId: string }> }
) {
  try {
    const { leagueId: lid } = await params;
    const leagueId = parseInt(lid, 10);
    const league = LEAGUES[leagueId];
    if (!league) {
      return NextResponse.json({ error: 'Invalid league' }, { status: 400 });
    }

    const url = new URL(request.url);
    const type = url.searchParams.get('type') ?? 'recent';

    // ---- RECENT RESULTS ----
    // Prefer football-data.org finished matches (full season history + team crests,
    // works even when the last matchday was >3 days ago). Fall back to The Odds API
    // /scores (3-day window) for competitions not on the football-data free plan (e.g. Europa League).
    if (type === 'recent') {
      if (FD_COMPETITION_CODES[leagueId]) {
        const fdFixtures = await getRecentResults(leagueId, 12);
        if (fdFixtures.length > 0) {
          return NextResponse.json({ fixtures: fdFixtures });
        }
      }
      const scores = await getScores(league.sportKey, 3);
      const fixtures = buildRecentResults(scores);
      return NextResponse.json({ fixtures });
    }

    // ---- UPCOMING FIXTURES + PREDICTIONS ----
    // Real upcoming matches with bookmaker odds from The Odds API.
    if (type === 'upcoming') {
      const oddsData = await getOdds(league.sportKey);

      const now = Date.now();
      // Events without usable bookmaker odds are skipped: with no odds there is
      // no prediction to show.
      const fixtures = (oddsData ?? [])
        .filter((ev: any) => new Date(ev?.commence_time ?? 0).getTime() >= now - 2 * 60 * 60 * 1000)
        .sort(
          (a: any, b: any) =>
            new Date(a?.commence_time ?? 0).getTime() - new Date(b?.commence_time ?? 0).getTime()
        )
        .slice(0, 12)
        .flatMap((ev: any) => {
          const odds = parseEventOdds(ev);
          const prediction = generatePrediction(odds);
          if (!prediction) return [];
          return {
            fixture: {
              id: hashId(ev?.id ?? `${ev?.home_team}-${ev?.away_team}-${ev?.commence_time}`),
              date: ev?.commence_time ?? '',
              status: { short: 'NS' },
            },
            teams: {
              home: { id: 0, name: ev?.home_team ?? 'Home', logo: '' },
              away: { id: 0, name: ev?.away_team ?? 'Away', logo: '' },
            },
            prediction,
            source: 'odds',
          };
        });

      return NextResponse.json({ fixtures });
    }

    return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
  } catch (err: any) {
    console.error('Fixtures API error:', err?.message);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
