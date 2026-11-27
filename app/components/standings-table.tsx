'use client';

import { useEffect, useId, useState } from 'react';
import Image from 'next/image';
import { Trophy } from 'lucide-react';
import { VStack, HStack } from '@astryxdesign/core/Stack';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Badge } from '@astryxdesign/core/Badge';
import { StatusDot } from '@astryxdesign/core/StatusDot';
import { Text } from '@astryxdesign/core/Text';
import { Icon } from '@astryxdesign/core/Icon';
import type { ViewId } from './header';
import { TableSkeleton } from './loading-skeleton';

interface StandingsEntry {
  rank: number;
  team: { id: number; name: string; logo: string };
  points: number;
  goalsDiff: number;
  all: {
    played: number;
    win: number;
    draw: number;
    lose: number;
    goals: { for: number; against: number };
  };
  form: string | null;
  description: string | null;
}

interface StandingsTableProps {
  leagueId: number;
  leagueName?: string;
  hasStandings?: boolean;
  onSelectView?: (view: ViewId) => void;
}

export default function StandingsTable({
  leagueId,
  leagueName = 'League',
  hasStandings = true,
  onSelectView,
}: StandingsTableProps) {
  const captionId = useId();
  const [standings, setStandings] = useState<StandingsEntry[]>([]);
  const [seasonLabel, setSeasonLabel] = useState<string | null>(null);
  const [currentMatchday, setCurrentMatchday] = useState<number | null>(null);
  const [loading, setLoading] = useState(hasStandings);
  const [error, setError] = useState<string | null>(null);
  const [prevLeagueId, setPrevLeagueId] = useState(leagueId);

  if (prevLeagueId !== leagueId) {
    setPrevLeagueId(leagueId);
    setLoading(hasStandings);
    setError(null);
  }

  useEffect(() => {
    if (!hasStandings) return;
    let cancelled = false;

    fetch(`/api/league/${leagueId}`)
      .then(async (r) => {
        if (!r.ok) throw new Error(`Standings request failed (${r.status})`);
        return r.json();
      })
      .then((data) => {
        if (!cancelled) {
          setStandings(data?.standings ?? []);
          setSeasonLabel(data?.seasonLabel ?? null);
          setCurrentMatchday(data?.currentMatchday ?? null);
          setLoading(false);
        }
      })
      .catch((err: any) => {
        if (!cancelled) {
          setError(err?.message ?? 'Failed to load standings');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [leagueId, hasStandings]);

  if (!hasStandings) {
    return (
      <EmptyState
        title={`${leagueName} standings unavailable`}
        description={`${leagueName} standings are not included on the free football-data.org tier. Recent results and upcoming match predictions are still available.`}
        icon={<Icon icon={Trophy} size="lg" color="secondary" />}
        actions={
          onSelectView ? (
            <>
              <Button
                label="View Results"
                variant="primary"
                onClick={() => onSelectView('results')}
              />
              <Button
                label="View Predictions"
                variant="secondary"
                onClick={() => onSelectView('predictions')}
              />
            </>
          ) : undefined
        }
      />
    );
  }

  if (loading) return <TableSkeleton rows={10} />;

  if (error) {
    return (
      <Banner
        status="error"
        title="Unable to load standings"
        description={error}
      />
    );
  }

  if (!standings.length) {
    return (
      <EmptyState
        title="No standings available"
        description="League table data for this competition is not currently available."
        icon={<Icon icon={Trophy} size="lg" color="secondary" />}
      />
    );
  }

  const totalTeams = standings.length;

  return (
    <VStack gap={3}>
      {seasonLabel && (
        <Banner
          status="info"
          title={`Live ${seasonLabel} season standings`}
          description={
            currentMatchday
              ? `Updated through matchday ${currentMatchday}.`
              : 'Live competition table.'
          }
        />
      )}

      {/* Modern Web Guidance (responsive-table):
          Keyboard-scrollable region (tabIndex=0, role=region, aria-labelledby) with
          sticky thead, sticky row header <th scope="row">, and @container stacked card fallback. */}
      <VStack
        tabIndex={0}
        role="region"
        aria-labelledby={captionId}
        className="fiq-table-wrapper"
      >
        <table className="fiq-standings-table">
          <caption id={captionId} className="visually-hidden">
            {leagueName} {seasonLabel ? `${seasonLabel} ` : ''}standings table
          </caption>
          <thead>
            <tr>
              <th scope="col" className="fiq-col-start">Team</th>
              <th scope="col">#</th>
              <th scope="col">P</th>
              <th scope="col">W</th>
              <th scope="col">D</th>
              <th scope="col">L</th>
              <th scope="col">GF</th>
              <th scope="col">GA</th>
              <th scope="col">GD</th>
              <th scope="col">Pts</th>
              <th scope="col">Form</th>
            </tr>
          </thead>
          <tbody>
            {standings.map((entry, idx) => {
              const rank = entry?.rank ?? idx + 1;
              const isCL = rank <= 4;
              const isRelegation = totalTeams >= 8 && rank >= totalTeams - 2;
              const zone = isCL ? 'cl' : isRelegation ? 'relegation' : undefined;
              const gd = entry?.goalsDiff ?? 0;

              return (
                <tr
                  key={`${entry?.rank ?? idx}-${entry?.team?.name ?? idx}`}
                  data-zone={zone}
                >
                  <th scope="row">
                    <HStack gap={2} align="center">
                      {entry?.team?.logo && (
                        <Image
                          src={entry.team.logo}
                          alt=""
                          width={24}
                          height={24}
                          className="h-6 w-6 flex-shrink-0 object-contain"
                        />
                      )}
                      <Text weight="medium" maxLines={1}>
                        {entry?.team?.name ?? 'Unknown'}
                      </Text>
                    </HStack>
                  </th>
                  <td data-col="rank" className="text-center">
                    <Text hasTabularNumbers type="supporting" color="secondary">
                      {rank}
                    </Text>
                  </td>
                  <td data-col="played" className="text-center">
                    <Text hasTabularNumbers type="supporting">
                      {entry?.all?.played ?? 0}
                    </Text>
                  </td>
                  <td data-col="win" className="text-center">
                    <Text hasTabularNumbers type="supporting" color="accent">
                      {entry?.all?.win ?? 0}
                    </Text>
                  </td>
                  <td data-col="draw" className="text-center">
                    <Text hasTabularNumbers type="supporting" color="secondary">
                      {entry?.all?.draw ?? 0}
                    </Text>
                  </td>
                  <td data-col="lose" className="text-center">
                    <Text hasTabularNumbers type="supporting" color="secondary">
                      {entry?.all?.lose ?? 0}
                    </Text>
                  </td>
                  <td data-col="gf" className="text-center">
                    <Text hasTabularNumbers type="supporting">
                      {entry?.all?.goals?.for ?? 0}
                    </Text>
                  </td>
                  <td data-col="ga" className="text-center">
                    <Text hasTabularNumbers type="supporting">
                      {entry?.all?.goals?.against ?? 0}
                    </Text>
                  </td>
                  <td data-col="gd" className="text-center">
                    <Text
                      hasTabularNumbers
                      type="supporting"
                      weight={gd !== 0 ? 'medium' : 'normal'}
                      color={gd > 0 ? 'accent' : 'secondary'}
                    >
                      {gd > 0 ? `+${gd}` : gd}
                    </Text>
                  </td>
                  <td data-col="pts" className="text-center">
                    <Text hasTabularNumbers weight="bold" color="accent">
                      {entry?.points ?? 0}
                    </Text>
                  </td>
                  <td data-col="form">
                    <HStack gap={0.5} justify="center" align="center">
                      {(entry?.form ?? '')
                        .split('')
                        .filter(Boolean)
                        .map((r, fi) => (
                          <Badge
                            key={fi}
                            variant={
                              r === 'W'
                                ? 'success'
                                : r === 'D'
                                  ? 'warning'
                                  : r === 'L'
                                    ? 'error'
                                    : 'neutral'
                            }
                            label={r}
                          />
                        ))}
                    </HStack>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </VStack>

      {/* Qualification / Relegation Legend */}
      <HStack gap={4} wrap="wrap" align="center" paddingInline={1}>
        <HStack gap={1.5} align="center">
          <StatusDot variant="accent" label="Champions League qualification zone" />
          <Text type="supporting" color="secondary">
            Champions League (Top 4)
          </Text>
        </HStack>
        <HStack gap={1.5} align="center">
          <StatusDot variant="error" label="Relegation zone" />
          <Text type="supporting" color="secondary">
            Relegation (Bottom 3)
          </Text>
        </HStack>
      </HStack>
    </VStack>
  );
}
