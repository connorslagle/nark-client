import { useState } from 'react';
import { useResearchFeed, type ResearchFeedItem } from '@/hooks/useResearchFeed';
import { ResearchFeedCard } from './ResearchFeedCard';
import { PaperDetailDialog } from './PaperDetailDialog';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { RelaySelector } from '@/components/RelaySelector';
import { RefreshCw, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface ResearchFeedProps {
  limit?: number;
}

export function ResearchFeed({ limit = 10 }: ResearchFeedProps) {
  const [selectedItem, setSelectedItem] = useState<ResearchFeedItem | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const { data: feedItems, isLoading, error, refetch, isFetching } = useResearchFeed(limit);

  const handleViewDetails = (item: ResearchFeedItem) => {
    setSelectedItem(item);
    setDialogOpen(true);
  };

  // Loading state with skeleton cards
  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-24" />
                </div>
                <Skeleton className="h-6 w-3/4" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
                <div className="flex items-center gap-3">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <Skeleton className="h-4 w-32" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Failed to load research feed. Please try again or switch relays.
        </AlertDescription>
      </Alert>
    );
  }

  // Empty state
  if (!feedItems || feedItems.length === 0) {
    return (
      <div className="col-span-full">
        <Card className="border-dashed">
          <CardContent className="py-12 px-8 text-center">
            <div className="max-w-sm mx-auto space-y-6">
              <div className="space-y-2">
                <h3 className="text-lg font-semibold">No Research Found</h3>
                <p className="text-sm text-muted-foreground">
                  Follow researchers to see their papers and notes in your feed,
                  or try switching to a different relay.
                </p>
              </div>
              <RelaySelector className="w-full" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {/* Refresh button */}
        <div className="flex justify-end">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isFetching ? 'animate-spin' : ''}`} />
            Refresh Feed
          </Button>
        </div>

        {/* Feed items */}
        <div className="grid gap-4">
          {feedItems.map((item) => (
            <ResearchFeedCard
              key={item.id}
              item={item}
              onViewDetails={handleViewDetails}
            />
          ))}
        </div>

        {/* Load more button (if we have exactly the limit, there might be more) */}
        {feedItems.length === limit && (
          <div className="text-center pt-4">
            <Button variant="outline" disabled>
              Load More (Coming Soon)
            </Button>
          </div>
        )}
      </div>

      {/* Detail dialog */}
      <PaperDetailDialog
        item={selectedItem}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </>
  );
}