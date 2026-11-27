'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Calendar, Clock } from 'lucide-react';
import { VStack, HStack } from '@astryxdesign/core/Stack';
import { Grid } from '@astryxdesign/core/Grid';
import { Card } from '@astryxdesign/core/Card';
import { Banner } from '@astryxdesign/core/Banner';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Badge } from '@astryxdesign/core/Badge';
import { Text } from '@astryxdesign/core/Text';
import { Icon } from '@astryxdesign/core/Icon';
import { SafeDate } from '@/components/safe-format';
import { CardSkeleton } from './loading-skeleton';

interface Fixture {
  fixture: { id: number; date: string; status: { short: string; long: string } };
  teams: {
    home: { id: number; name: string; logo: string; winner: boolean | null };
    away: { id: number; name: string; logo: string; winner: boolean | null };
  };
  goals: { home: number | null; away: number | null };
}

export default function RecentResults({ leagueId }: { leagueId: number }) {
  const [fixtures, setFixtures] = useState<Fixture[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [prevLeagueId, setPrevLeagueId] = useState(leagueId);

  if (prevLeagueId !== leagueId) {
    setPrevLeagueId(leagueId);
    setLoading(true);
    setError(null);
  }

  useEffect(() => {
    let cancelled = false;

    fetch(`/api/fixtures/${leagueId}?type=recent`)
      .then(async (r) => {
        if (!r.ok) throw new Error(`Results request failed (${r.status})`);
        return r.json();
      })
      .then((data) => {
        if (!cancelled) {
          setFixtures(data?.fixtures ?? []);
          setLoading(false);
        }
      })
      .catch((err: any) => {
        if (!cancelled) {
          setError(err?.message ?? 'Failed to load results');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [leagueId]);

  if (loading) return <CardSkeleton count={6} />;

  if (error) {
    return (
      <Banner
        status="error"
        title="Unable to load recent results"
        description={error}
      />
    );
  }

  if (!fixtures.length) {
    return (
      <EmptyState
        title="No recent results"
        description="Completed matches for this competition will appear here once finalized."
        icon={<Icon icon={Calendar} size="lg" color="secondary" />}
      />
    );
  }

  return (
    <Grid gap={4} columns={{ minWidth: 320, max: 2, repeat: 'fit' }}>
      {fixtures.map((fix, idx) => {
        const homeWin = fix?.teams?.home?.winner === true;
        const awayWin = fix?.teams?.away?.winner === true;
        const isDraw = fix?.teams?.home?.winner === null && fix?.goals?.home != null;
        const statusShort = fix?.fixture?.status?.short ?? 'FT';

        return (
          <VStack
            key={fix?.fixture?.id ?? idx}
            as="article"
            className={idx >= 4 ? 'fiq-card fiq-deferred-card' : 'fiq-card'}
          >
            <Card>
              <VStack gap={3}>
                {/* Match date and status */}
                <HStack justify="between" align="center" gap={2}>
                  <HStack gap={1.5} align="center">
                    <Icon icon={Clock} size="xsm" color="secondary" />
                    <Text type="supporting" color="secondary">
                      <SafeDate date={fix?.fixture?.date ?? ''} options={{ dateStyle: 'medium' }} />
                    </Text>
                  </HStack>
                  <Badge
                    variant={statusShort === 'FT' ? 'success' : 'warning'}
                    label={statusShort}
                  />
                </HStack>

                {/* Teams and final score */}
                <VStack className="fiq-match-row">
                  <HStack gap={2} align="center" width="100%">
                    {fix?.teams?.home?.logo && (
                      <Image
                        src={fix.teams.home.logo}
                        alt=""
                        width={28}
                        height={28}
                        className="h-7 w-7 flex-shrink-0 object-contain"
                      />
                    )}
                    <Text
                      weight={homeWin ? 'bold' : 'normal'}
                      color={homeWin ? 'primary' : 'secondary'}
                      maxLines={1}
                    >
                      {fix?.teams?.home?.name ?? 'Home'}
                    </Text>
                  </HStack>

                  <Card variant={isDraw ? 'yellow' : 'muted'} padding={1.5}>
                    <HStack gap={1.5} align="center" justify="center" paddingInline={1.5}>
                      <Text
                        hasTabularNumbers
                        size="lg"
                        weight="bold"
                        color={homeWin ? 'accent' : 'primary'}
                        textWrap="nowrap"
                      >
                        {fix?.goals?.home ?? 0}
                      </Text>
                      <Text color="secondary" aria-hidden="true" textWrap="nowrap">
                        –
                      </Text>
                      <Text
                        hasTabularNumbers
                        size="lg"
                        weight="bold"
                        color={awayWin ? 'accent' : 'primary'}
                        textWrap="nowrap"
                      >
                        {fix?.goals?.away ?? 0}
                      </Text>
                    </HStack>
                  </Card>

                  <HStack gap={2} align="center" justify="end" width="100%">
                    <Text
                      weight={awayWin ? 'bold' : 'normal'}
                      color={awayWin ? 'primary' : 'secondary'}
                      justify="end"
                      maxLines={1}
                    >
                      {fix?.teams?.away?.name ?? 'Away'}
                    </Text>
                    {fix?.teams?.away?.logo && (
                      <Image
                        src={fix.teams.away.logo}
                        alt=""
                        width={28}
                        height={28}
                        className="h-7 w-7 flex-shrink-0 object-contain"
                      />
                    )}
                  </HStack>
                </VStack>
              </VStack>
            </Card>
          </VStack>
        );
      })}
    </Grid>
  );
}
