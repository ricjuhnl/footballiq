'use client';

import { useEffect, useState } from 'react';
import { CalendarDays, Sparkles } from 'lucide-react';
import { VStack, HStack } from '@astryxdesign/core/Stack';
import { Grid } from '@astryxdesign/core/Grid';
import { Card } from '@astryxdesign/core/Card';
import { Banner } from '@astryxdesign/core/Banner';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Badge } from '@astryxdesign/core/Badge';
import { Token } from '@astryxdesign/core/Token';
import { Divider } from '@astryxdesign/core/Divider';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { Icon } from '@astryxdesign/core/Icon';
import { SafeDate, SafeTime } from '@/components/safe-format';
import { CardSkeleton } from './loading-skeleton';

interface TipSelection {
  id: string;
  leagueId: number;
  leagueName: string;
  leagueFlag: string;
  kickoff: string;
  homeTeam: string;
  awayTeam: string;
  market: string;
  marketCode: 'home' | 'draw' | 'away' | 'over25';
  probability: number;
  odds: number;
}

interface Tip {
  id: string;
  label: 'Single' | 'Double' | 'Treble';
  combinedOdds: number;
  combinedPct: number;
  selections: TipSelection[];
}

const MARKET_TOKEN_COLOR: Record<TipSelection['marketCode'], 'green' | 'yellow' | 'red' | 'blue'> = {
  home: 'green',
  draw: 'yellow',
  away: 'red',
  over25: 'blue',
};

export default function BestTips() {
  const [tips, setTips] = useState<Tip[]>([]);
  const [filters, setFilters] = useState<{ minPct: number; minOdds: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetch('/api/tips')
      .then(async (r) => {
        if (!r.ok) throw new Error(`Tips request failed (${r.status})`);
        return r.json();
      })
      .then((data) => {
        if (!cancelled) {
          setTips(data?.tips ?? []);
          setFilters(data?.filters ?? null);
          setLoading(false);
        }
      })
      .catch((err: any) => {
        if (!cancelled) {
          setError(err?.message ?? 'Failed to load tips');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <CardSkeleton count={3} />;

  if (error) {
    return (
      <Banner
        status="error"
        title="Unable to load best tips"
        description={error}
      />
    );
  }

  const pickCount = tips.reduce((acc, t) => acc + t.selections.length, 0);
  const minPct = filters?.minPct ?? 58;
  const minOdds = filters?.minOdds?.toFixed?.(2) ?? '1.40';

  return (
    <VStack id="tips" gap={5}>
      {/* Section header */}
      <HStack justify="between" align="center" wrap="wrap" gap={3}>
        <HStack gap={2} align="center">
          <Icon icon={Sparkles} size="md" color="accent" />
          <VStack gap={0.5}>
            <Heading level={2}>Best Tips</Heading>
            <Text type="supporting" color="secondary">
              Top upcoming picks across all 8 competitions, grouped into tips of max 2–3 selections
            </Text>
          </VStack>
        </HStack>

        <HStack gap={2} wrap="wrap">
          <Token label={`Probability > ${minPct}%`} color="green" size="sm" />
          <Token label={`Odds > ${minOdds}`} color="teal" size="sm" />
        </HStack>
      </HStack>

      {!tips.length ? (
        <EmptyState
          title="No tips available right now"
          description={`No upcoming match currently clears the >${minPct}% probability and >${minOdds} odds threshold. Check back when new odds are published.`}
          icon={<Icon icon={Sparkles} size="lg" color="secondary" />}
        />
      ) : (
        <Grid gap={4} columns={{ minWidth: 340, max: 2, repeat: 'fit' }}>
          {tips.map((tip, idx) => (
            <VStack
              key={tip.id}
              as="article"
              className={idx >= 4 ? 'fiq-card fiq-deferred-card' : 'fiq-card'}
            >
              <Card>
                <VStack gap={3}>
                  {/* Card header */}
                  <HStack justify="between" align="center" gap={2}>
                    <HStack gap={2} align="center">
                      <Heading level={3}>{`Tip ${idx + 1}`}</Heading>
                      <Badge variant="info" label={tip.label} />
                    </HStack>
                    <VStack align="end" gap={0}>
                      <Text type="supporting" color="secondary">
                        Total odds
                      </Text>
                      <Text hasTabularNumbers size="lg" weight="bold" color="accent">
                        {tip.combinedOdds.toFixed(2)}
                      </Text>
                    </VStack>
                  </HStack>

                  <Divider />

                  {/* Selections */}
                  <VStack gap={3}>
                    {tip.selections.map((sel, selIdx) => (
                      <VStack key={sel.id} gap={3}>
                        {selIdx > 0 && <Divider />}
                        <HStack justify="between" align="start" gap={3}>
                          <VStack gap={1.5} width="100%">
                            <Text weight="semibold" maxLines={1}>
                              {`${sel.homeTeam} vs ${sel.awayTeam}`}
                            </Text>
                            <HStack gap={2} wrap="wrap" align="center">
                              <Text type="supporting" color="secondary">
                                <Text aria-hidden="true">{sel.leagueFlag} </Text>
                                {sel.leagueName}
                              </Text>
                              <HStack gap={1} align="center">
                                <Icon icon={CalendarDays} size="xsm" color="secondary" />
                                <Text type="supporting" color="secondary">
                                  <SafeDate
                                    date={sel.kickoff}
                                    options={{ timeZone: 'Europe/Amsterdam', month: 'short', day: 'numeric' }}
                                  />{' '}
                                  <SafeTime
                                    date={sel.kickoff}
                                    options={{
                                      timeZone: 'Europe/Amsterdam',
                                      hour: '2-digit',
                                      minute: '2-digit',
                                      hour12: false,
                                    }}
                                  />
                                </Text>
                              </HStack>
                              <Token
                                label={sel.market}
                                color={MARKET_TOKEN_COLOR[sel.marketCode] ?? 'green'}
                                size="sm"
                              />
                            </HStack>
                          </VStack>

                          <VStack align="end" gap={0}>
                            <Text hasTabularNumbers weight="bold">
                              {Math.round(sel.probability)}%
                            </Text>
                            <Text hasTabularNumbers type="supporting" color="secondary">
                              @{sel.odds.toFixed(2)}
                            </Text>
                          </VStack>
                        </HStack>
                      </VStack>
                    ))}
                  </VStack>

                  <Divider />

                  {/* Footer */}
                  <HStack justify="between" align="center">
                    <Text type="supporting" color="secondary">
                      Est. combined probability
                    </Text>
                    <Text hasTabularNumbers weight="bold" color="accent">
                      {Math.round(tip.combinedPct)}%
                    </Text>
                  </HStack>
                </VStack>
              </Card>
            </VStack>
          ))}
        </Grid>
      )}

      {pickCount > 0 && (
        <Text type="supporting" color="secondary" justify="center" display="block">
          {`${pickCount} selection${pickCount !== 1 ? 's' : ''} across ${tips.length} tip${tips.length !== 1 ? 's' : ''} · FootballIQ thresholds: probability >${minPct}%, odds >${minOdds}`}
        </Text>
      )}
    </VStack>
  );
}
