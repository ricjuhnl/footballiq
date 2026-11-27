'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { BarChart3, Calendar, Target, TrendingUp, Zap } from 'lucide-react';
import { VStack, HStack } from '@astryxdesign/core/Stack';
import { Grid } from '@astryxdesign/core/Grid';
import { Card } from '@astryxdesign/core/Card';
import { Banner } from '@astryxdesign/core/Banner';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Badge } from '@astryxdesign/core/Badge';
import { Divider } from '@astryxdesign/core/Divider';
import { ProgressBar } from '@astryxdesign/core/ProgressBar';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { Icon } from '@astryxdesign/core/Icon';
import { SafeDate, SafeTime } from '@/components/safe-format';
import type { Prediction } from '@/lib/predictions';
import { CardSkeleton } from './loading-skeleton';

interface FixtureWithPrediction {
  fixture: { id: number; date: string; status: { short: string } };
  teams: {
    home: { id: number; name: string; logo: string };
    away: { id: number; name: string; logo: string };
  };
  prediction: Prediction | null;
}

function confidenceVariant(confidence: string): 'success' | 'warning' | 'error' {
  if (confidence === 'High') return 'success';
  if (confidence === 'Medium') return 'warning';
  return 'error';
}

export default function UpcomingPredictions({ leagueId }: { leagueId: number }) {
  const [fixtures, setFixtures] = useState<FixtureWithPrediction[]>([]);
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

    fetch(`/api/fixtures/${leagueId}?type=upcoming`)
      .then(async (r) => {
        if (!r.ok) throw new Error(`Predictions request failed (${r.status})`);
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
          setError(err?.message ?? 'Failed to load predictions');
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
        title="Unable to load predictions"
        description={error}
      />
    );
  }

  if (!fixtures.length) {
    return (
      <EmptyState
        title="No upcoming fixtures"
        description="Upcoming match predictions will appear here once bookmaker odds are published."
        icon={<Icon icon={TrendingUp} size="lg" color="secondary" />}
      />
    );
  }

  return (
    <Grid id="predictions" gap={4} columns={{ minWidth: 340, max: 2, repeat: 'fit' }}>
      {fixtures.map((fix, idx) => {
        const pred = fix?.prediction;
        const homeName = fix?.teams?.home?.name ?? 'Home';
        const awayName = fix?.teams?.away?.name ?? 'Away';

        return (
          <VStack
            key={fix?.fixture?.id ?? idx}
            as="article"
            className={idx >= 4 ? 'fiq-card fiq-deferred-card' : 'fiq-card'}
          >
            <Card>
              <VStack gap={3}>
                {/* Kickoff & Confidence */}
                <HStack justify="between" align="center" gap={2}>
                  <HStack gap={1.5} align="center">
                    <Icon icon={Calendar} size="xsm" color="secondary" />
                    <Text type="supporting" color="secondary">
                      <SafeDate date={fix?.fixture?.date ?? ''} options={{ dateStyle: 'medium' }} />
                      {' · '}
                      <SafeTime
                        date={fix?.fixture?.date ?? ''}
                        options={{ hour: '2-digit', minute: '2-digit' }}
                        localize
                      />
                    </Text>
                  </HStack>
                  {pred && (
                    <Badge
                      variant={confidenceVariant(pred.confidence ?? 'Low')}
                      label={`${pred.confidence ?? 'Low'} confidence`}
                      icon={<Icon icon={Zap} size="xsm" />}
                    />
                  )}
                </HStack>

                {/* Matchup */}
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
                    <Heading level={3} weight="semibold" maxLines={1}>
                      {homeName}
                    </Heading>
                  </HStack>

                  <Text type="supporting" weight="bold" color="secondary" textWrap="nowrap">
                    vs
                  </Text>

                  <HStack gap={2} align="center" justify="end" width="100%">
                    <Text weight="semibold" justify="end" maxLines={1}>
                      {awayName}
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

                <Divider />

                {pred ? (
                  <VStack gap={3}>
                    {/* 1X2 Probability bars */}
                    <VStack gap={2}>
                      <ProgressBar
                        label={`Home win (${homeName})`}
                        value={Math.min(pred.homeWinPct ?? 0, 100)}
                        max={100}
                        variant="success"
                        hasValueLabel
                        formatValueLabel={(v) => `${v.toFixed(1)}%`}
                      />
                      <ProgressBar
                        label="Draw"
                        value={Math.min(pred.drawPct ?? 0, 100)}
                        max={100}
                        variant="warning"
                        hasValueLabel
                        formatValueLabel={(v) => `${v.toFixed(1)}%`}
                      />
                      <ProgressBar
                        label={`Away win (${awayName})`}
                        value={Math.min(pred.awayWinPct ?? 0, 100)}
                        max={100}
                        variant="error"
                        hasValueLabel
                        formatValueLabel={(v) => `${v.toFixed(1)}%`}
                      />
                    </VStack>

                    {/* Recommended pick */}
                    <Card variant="green" padding={2}>
                      <HStack gap={2} align="center">
                        <Icon icon={Target} size="sm" color="accent" />
                        <Text weight="semibold" color="primary">
                          {pred.recommendedBet ?? 'N/A'}
                        </Text>
                      </HStack>
                    </Card>

                    {/* Secondary market probabilities */}
                    <Grid gap={2} columns={2}>
                      <Card variant="muted" padding={2}>
                        <VStack gap={0.5} align="center">
                          <Text type="supporting" color="secondary">
                            Over 2.5 Goals
                          </Text>
                          <Text hasTabularNumbers size="lg" weight="bold">
                            {Math.round(pred.over25Pct ?? 0)}%
                          </Text>
                        </VStack>
                      </Card>
                      <Card variant="muted" padding={2}>
                        <VStack gap={0.5} align="center">
                          <Text type="supporting" color="secondary">
                            BTTS
                          </Text>
                          <Text hasTabularNumbers size="lg" weight="bold">
                            {Math.round(pred.bttsPct ?? 0)}%
                          </Text>
                        </VStack>
                      </Card>
                    </Grid>

                    {/* Bookmaker odds */}
                    {pred.oddsAvailable && (
                      <VStack gap={2}>
                        <Grid gap={2} columns={{ minWidth: 68, max: 4, repeat: 'fit' }}>
                          <Card variant="muted" padding={1.5}>
                            <VStack gap={0.5} align="center">
                              <Text type="supporting" color="secondary">
                                Home
                              </Text>
                              <Text hasTabularNumbers weight="bold" color="accent">
                                {(pred.homeOdds ?? 0).toFixed(2)}
                              </Text>
                            </VStack>
                          </Card>
                          <Card variant="muted" padding={1.5}>
                            <VStack gap={0.5} align="center">
                              <Text type="supporting" color="secondary">
                                Draw
                              </Text>
                              <Text hasTabularNumbers weight="bold">
                                {(pred.drawOdds ?? 0).toFixed(2)}
                              </Text>
                            </VStack>
                          </Card>
                          <Card variant="muted" padding={1.5}>
                            <VStack gap={0.5} align="center">
                              <Text type="supporting" color="secondary">
                                Away
                              </Text>
                              <Text hasTabularNumbers weight="bold">
                                {(pred.awayOdds ?? 0).toFixed(2)}
                              </Text>
                            </VStack>
                          </Card>
                          {(pred.over25Odds ?? 0) > 0 && (
                            <Card variant="muted" padding={1.5}>
                              <VStack gap={0.5} align="center">
                                <Text type="supporting" color="secondary">
                                  O2.5
                                </Text>
                                <Text hasTabularNumbers weight="bold" color="accent">
                                  {(pred.over25Odds ?? 0).toFixed(2)}
                                </Text>
                              </VStack>
                            </Card>
                          )}
                        </Grid>

                        <HStack gap={1.5} align="center">
                          <Icon icon={BarChart3} size="xsm" color="secondary" />
                          <Text type="supporting" color="secondary">
                            Derived from live bookmaker odds (1X2 &amp; O/U 2.5)
                          </Text>
                        </HStack>
                      </VStack>
                    )}
                  </VStack>
                ) : (
                  <Text type="supporting" color="secondary" justify="center">
                    Prediction unavailable for this fixture.
                  </Text>
                )}
              </VStack>
            </Card>
          </VStack>
        );
      })}
    </Grid>
  );
}
