import { useState } from 'react';
import { useResearchFeed, type ResearchFeedItem } from '@/hooks/useResearchFeed';
import { useRelayScan } from '@/hooks/useRelayScan';
import { ResearchFeedCard } from './ResearchFeedCard';
import { PaperDetailDialog } from './PaperDetailDialog';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { RelaySelector } from '@/components/RelaySelector';
import { RefreshCw, AlertCircle, Search, X } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';

interface ResearchFeedProps {
  limit?: number;
}

export function ResearchFeed({ limit = 10 }: ResearchFeedProps) {
  const [selectedItem, setSelectedItem] = useState<ResearchFeedItem | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [showScannedResults, setShowScannedResults] = useState(false);
  const { data: feedItems, isLoading, error, refetch, isFetching } = useResearchFeed(limit);
  const { scanRelay, clearScan, scanProgress, scannedItems, currentRelay } = useRelayScan();

  const handleViewDetails = (item: ResearchFeedItem) => {
    setSelectedItem(item);
    setDialogOpen(true);
  };

  const handleScan = async () => {
    setShowScannedResults(true);
    await scanRelay(100);
  };

  const handleClearScan = () => {
    clearScan();
    setShowScannedResults(false);
  };

  // Determine which items to show
  const displayItems = showScannedResults ? scannedItems : feedItems;

  // Loading state with skeleton cards (but not when scanning)
  if (isLoading && !scanProgress.isScanning) {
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

  // Empty state (when not showing scan results)
  if (!showScannedResults && (!feedItems || feedItems.length === 0) && !scanProgress.isScanning) {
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
        {/* Action buttons and status */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {showScannedResults && (
              <>
                <Badge variant="secondary" className="px-3 py-1">
                  Scan Results: {scannedItems.length} items
                </Badge>
                <Badge variant="outline" className="px-3 py-1">
                  Relay: {currentRelay}
                </Badge>
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            {!showScannedResults ? (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleScan}
                  disabled={scanProgress.isScanning}
                >
                  <Search className={`h-4 w-4 mr-2 ${scanProgress.isScanning ? 'animate-pulse' : ''}`} />
                  Scan Relay (100 items)
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => refetch()}
                  disabled={isFetching}
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${isFetching ? 'animate-spin' : ''}`} />
                  Refresh Feed
                </Button>
              </>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={handleClearScan}
              >
                <X className="h-4 w-4 mr-2" />
                Clear Scan Results
              </Button>
            )}
          </div>
        </div>

        {/* Scan progress indicator */}
        {scanProgress.isScanning && (
          <Card>
            <CardContent className="py-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>Scanning relay for academic content...</span>
                  <span className="text-muted-foreground">
                    Checking {scanProgress.totalFollows} followed users
                  </span>
                </div>
                <Progress value={scanProgress.followsChecked / Math.max(scanProgress.totalFollows, 1) * 100} />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Feed items or scan results */}
        {displayItems && displayItems.length > 0 ? (
          <div className="grid gap-4">
            {displayItems.map((item) => (
              <ResearchFeedCard
                key={item.id}
                item={item}
                onViewDetails={handleViewDetails}
              />
            ))}
          </div>
        ) : showScannedResults && !scanProgress.isScanning ? (
          <Card className="border-dashed">
            <CardContent className="py-12 px-8 text-center">
              <div className="max-w-sm mx-auto space-y-6">
                <Search className="h-12 w-12 text-muted-foreground mx-auto" />
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold">No Academic Content Found</h3>
                  <p className="text-sm text-muted-foreground">
                    The scan didn't find any academic papers or research notes from your followed users on {currentRelay}.
                    Try switching to a different relay.
                  </p>
                </div>
                <div className="space-y-2">
                  <RelaySelector className="w-full" />
                  <Button onClick={handleClearScan} variant="outline" className="w-full">
                    Back to Feed
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : null}

        {/* Load more button (if we have exactly the limit and not showing scan results) */}
        {!showScannedResults && displayItems && displayItems.length === limit && (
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