'use client';

import { useCallback, useState } from 'react';
import { AppShell } from '@astryxdesign/core/AppShell';
import { Section } from '@astryxdesign/core/Section';
import { VStack, HStack } from '@astryxdesign/core/Stack';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { Token } from '@astryxdesign/core/Token';
import { Icon } from '@astryxdesign/core/Icon';
import { BarChart3, Brain, Sparkles, Zap } from 'lucide-react';
import Header, { type ViewId } from './header';
import LeagueTabs from './league-tabs';

export default function DashboardShell() {
  const [activeLeague, setActiveLeague] = useState<number>(39);
  const [activeView, setActiveView] = useState<ViewId>('standings');

  const handleSelectLeague = useCallback((id: number) => {
    setActiveLeague(id);
  }, []);

  const handleSelectView = useCallback((view: ViewId) => {
    setActiveView(view);
    const target = document.getElementById('dashboard-content');
    target?.scrollIntoView({ behavior: 'auto', block: 'start' });
  }, []);

  return (
    <AppShell
      height="auto"
      variant="surface"
      contentPadding={0}
      topNav={
        <Header
          activeView={activeView}
          onSelectView={handleSelectView}
        />
      }
    >
      {/* Hero section */}
      <Section variant="transparent" dividers={['bottom']} padding={0}>
        <VStack
          paddingBlock={8}
          paddingInline={4}
          align="center"
          className="fiq-hero-backdrop"
        >
          <VStack maxWidth={1200} width="100%" gap={3} align="center">
            <HStack gap={2} align="center">
              <Icon icon={Brain} size="lg" color="accent" />
              <Token label="8 European Competitions" color="green" size="sm" />
            </HStack>

            <Heading level={1} type="display-2" justify="center" textWrap="balance">
              FootballIQ
            </Heading>

            <VStack maxWidth={560} align="center">
              <Text as="p" type="large" color="secondary" justify="center" textWrap="pretty">
                Live league standings, recent results, and odds-driven match predictions across Europe&apos;s top competitions.
              </Text>
            </VStack>

            <HStack gap={2} wrap="wrap" justify="center" paddingBlockStart={2}>
              <Token
                label="Live Standings"
                color="default"
                size="sm"
                icon={<Icon icon={BarChart3} size="xsm" color="accent" />}
              />
              <Token
                label="1X2 & O/U 2.5 Odds Model"
                color="default"
                size="sm"
                icon={<Icon icon={Zap} size="xsm" color="accent" />}
              />
              <Token
                label="Daily Value Tips"
                color="default"
                size="sm"
                icon={<Icon icon={Sparkles} size="xsm" color="accent" />}
              />
            </HStack>
          </VStack>
        </VStack>
      </Section>

      {/* Main dashboard content */}
      <VStack id="dashboard-content" align="center" paddingBlock={6} paddingInline={4}>
        <VStack maxWidth={1200} width="100%">
          <LeagueTabs
            activeLeague={activeLeague}
            activeView={activeView}
            onSelectLeague={handleSelectLeague}
            onSelectView={handleSelectView}
          />
        </VStack>
      </VStack>

      {/* Footer landmark */}
      <Section variant="muted" dividers={['top']} paddingBlock={5} paddingInline={4}>
        <VStack as="footer" align="center" width="100%">
          <HStack maxWidth={1200} width="100%" justify="between" align="center" wrap="wrap" gap={2}>
            <Text type="supporting" weight="semibold" color="primary">
              FootballIQ
            </Text>
            <Text type="supporting" color="secondary">
              Standings &amp; results from football-data.org · Fixtures &amp; odds from The Odds API
            </Text>
          </HStack>
        </VStack>
      </Section>
    </AppShell>
  );
}
