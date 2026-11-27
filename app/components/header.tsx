'use client';

import { TopNav, TopNavHeading, TopNavItem } from '@astryxdesign/core/TopNav';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Icon } from '@astryxdesign/core/Icon';
import { Brain, Calendar, Moon, Sparkles, Sun, TrendingUp, Trophy } from 'lucide-react';
import { ClientOnly } from '@/components/client-only';
import { useColorScheme } from '@/app/providers';

export type ViewId = 'standings' | 'results' | 'predictions' | 'tips';

interface HeaderProps {
  activeView: ViewId;
  onSelectView: (view: ViewId) => void;
}

function ColorSchemeToggle() {
  const { stored, resolved, toggle } = useColorScheme();
  const isDark = resolved === 'dark';
  const nextLabel = isDark ? 'Switch to light theme' : 'Switch to dark theme';
  const modeNote = stored ? `Pinned to ${stored}` : 'Following system';

  return (
    <IconButton
      label={nextLabel}
      tooltip={`${modeNote} · ${nextLabel}`}
      variant="ghost"
      size="sm"
      icon={<Icon icon={isDark ? Sun : Moon} size="sm" />}
      onClick={toggle}
    />
  );
}

const NAV_ITEMS: ReadonlyArray<{
  id: ViewId;
  label: string;
  href: string;
  icon: typeof Trophy;
}> = [
  { id: 'standings', label: 'Standings', href: '/#standings', icon: Trophy },
  { id: 'results', label: 'Results', href: '/#results', icon: Calendar },
  { id: 'predictions', label: 'Predictions', href: '/#predictions', icon: TrendingUp },
  { id: 'tips', label: 'Best Tips', href: '/#tips', icon: Sparkles },
];

export default function Header({ activeView, onSelectView }: HeaderProps) {
  return (
    <TopNav
      label="Primary"
      heading={
        <TopNavHeading
          heading="FootballIQ"
          headingHref="/"
          logo={<Icon icon={Brain} size="lg" color="accent" />}
        />
      }
      startContent={
        <>
          {NAV_ITEMS.map((item) => (
            <TopNavItem
              key={item.id}
              label={item.label}
              href={item.href}
              icon={<Icon icon={item.icon} size="sm" />}
              isSelected={activeView === item.id}
              onClick={(e: React.MouseEvent) => {
                e.preventDefault();
                onSelectView(item.id);
              }}
            />
          ))}
        </>
      }
      endContent={
        <ClientOnly
          fallback={
            <IconButton
              label="Toggle color scheme"
              variant="ghost"
              size="sm"
              icon={<Icon icon={Moon} size="sm" />}
              isDisabled
            />
          }
        >
          <ColorSchemeToggle />
        </ClientOnly>
      }
    />
  );
}
