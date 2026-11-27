'use client';

import { VStack, HStack } from '@astryxdesign/core/Stack';
import { Grid } from '@astryxdesign/core/Grid';
import { Card } from '@astryxdesign/core/Card';
import { Skeleton } from '@astryxdesign/core/Skeleton';

export function TableSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <VStack gap={2} aria-hidden="true">
      <Skeleton height={40} radius={2} index={0} />
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} height={48} radius={2} index={i + 1} />
      ))}
    </VStack>
  );
}

export function CardSkeleton({ count = 4 }: { count?: number }) {
  return (
    <Grid gap={4} columns={{ minWidth: 320, max: 2, repeat: 'fit' }} aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <Card key={i}>
          <VStack gap={3}>
            <HStack justify="between" align="center">
              <Skeleton width={110} height={16} radius={1} index={i} />
              <Skeleton width={64} height={20} radius={2} index={i} />
            </HStack>
            <HStack justify="between" align="center" gap={3}>
              <Skeleton width="35%" height={28} radius={1} index={i} />
              <Skeleton width={64} height={36} radius={2} index={i} />
              <Skeleton width="35%" height={28} radius={1} index={i} />
            </HStack>
            <Skeleton height={12} radius={1} index={i} />
          </VStack>
        </Card>
      ))}
    </Grid>
  );
}
