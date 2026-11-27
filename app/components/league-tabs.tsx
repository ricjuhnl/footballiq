'use client';

import { useEffect, useRef } from 'react';
import { LEAGUES, LEAGUE_IDS } from '@/lib/constants';
import { VStack, HStack } from '@astryxdesign/core/Stack';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { Button } from '@astryxdesign/core/Button';
import { Token } from '@astryxdesign/core/Token';
import type { ViewId } from './header';
import StandingsTable from './standings-table';
import RecentResults from './recent-results';
import UpcomingPredictions from './upcoming-predictions';
import BestTips from './best-tips';

const VIEW_LABELS: Record<ViewId, string> = {
  standings: 'Standings',
  results: 'Recent Results',
  predictions: 'Upcoming Predictions',
  tips: 'Best Tips',
};

interface LeagueTabsProps {
  activeLeague: number;
  activeView: ViewId;
  onSelectLeague: (leagueId: number) => void;
  onSelectView: (view: ViewId) => void;
}

export default function LeagueTabs({
  activeLeague,
  activeView,
  onSelectLeague,
  onSelectView,
}: LeagueTabsProps) {
  const scrollerRef = useRef<HTMLElement | null>(null);
  const league = LEAGUES[activeLeague];
  const isTipsView = activeView === 'tips';

  // Modern Web Guidance (tabs): IntersectionObserver fallback for edge-fade masks
  // when scroll-driven animations (`animation-timeline: scroll()`) are not supported.
  useEffect(() => {
    if (isTipsView) return;
    const scroller = scrollerRef.current;
    if (!scroller) return;
    if (typeof CSS !== 'undefined' && CSS.supports('animation-timeline', 'scroll()')) {
      return;
    }

    const first = scroller.firstElementChild;
    const last = scroller.lastElementChild;
    if (!first || !last) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, intersectionRatio } of entries) {
          scroller.classList.toggle(
            target === first ? 'more-start' : 'more-end',
            intersectionRatio < 1,
          );
        }
      },
      { root: scroller, threshold: 1, rootMargin: '1px' },
    );

    observer.observe(first);
    observer.observe(last);
    return () => observer.disconnect();
  }, [isTipsView]);

  const handleLeagueClick = (id: number, targetEl?: HTMLElement | null) => {
    onSelectLeague(id);
    targetEl?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };

  return (
    <VStack id={activeView} gap={5}>
      {/* Single-row horizontally scrollable competition selector (hidden on cross-league Best Tips view) */}
      {!isTipsView && (
        <VStack gap={2}>
          <HStack justify="between" align="center" wrap="wrap" gap={2}>
            <HStack gap={2} align="center">
              <Text aria-hidden="true" size="xl">
                {league?.flag}
              </Text>
              <Heading level={2}>
                {`${league?.name ?? 'Competition'} — ${VIEW_LABELS[activeView]}`}
              </Heading>
            </HStack>
            <HStack gap={2} align="center">
              <Text type="supporting" color="secondary">
                {league?.country}
              </Text>
              {!league?.hasStandings && (
                <Token label="Predictions & Results only" color="gray" size="sm" />
              )}
            </HStack>
          </HStack>

          <HStack
            ref={scrollerRef}
            role="group"
            aria-label="Select competition"
            className="fiq-tab-scroller"
            paddingBlockEnd={1}
          >
            {LEAGUE_IDS.map((id) => {
              const l = LEAGUES[id];
              if (!l) return null;
              const isActive = id === activeLeague;
              return (
                <Button
                  key={id}
                  label={l.name}
                  variant={isActive ? 'primary' : 'secondary'}
                  size="sm"
                  icon={<Text aria-hidden="true">{l.flag}</Text>}
                  aria-pressed={isActive}
                  className="fiq-league-btn"
                  onClick={(e) => handleLeagueClick(id, e.currentTarget)}
                />
              );
            })}
          </HStack>
        </VStack>
      )}

      {/* Active view content */}
      <VStack key={`${activeLeague}-${activeView}`} className="fiq-fade-in">
        {activeView === 'standings' && (
          <StandingsTable
            leagueId={activeLeague}
            leagueName={league?.name ?? 'League'}
            hasStandings={league?.hasStandings ?? true}
            onSelectView={onSelectView}
          />
        )}
        {activeView === 'results' && <RecentResults leagueId={activeLeague} />}
        {activeView === 'predictions' && <UpcomingPredictions leagueId={activeLeague} />}
        {activeView === 'tips' && <BestTips />}
      </VStack>
    </VStack>
  );
}
