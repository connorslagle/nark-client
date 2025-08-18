import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { BookOpen, FileText, Calendar, Users, Tag } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useAuthor } from '@/hooks/useAuthor';
import { genUserName } from '@/lib/genUserName';
import type { ResearchFeedItem } from '@/hooks/useResearchFeed';
import { NARK_PAPER_KIND } from '@/lib/nark/kinds';

interface ResearchFeedCardProps {
  item: ResearchFeedItem;
  onViewDetails: (item: ResearchFeedItem) => void;
}

export function ResearchFeedCard({ item, onViewDetails }: ResearchFeedCardProps) {
  const author = useAuthor(item.authorPubkey);
  const metadata = author.data?.metadata;
  const displayName = metadata?.name || metadata?.display_name || genUserName(item.authorPubkey);
  const profileImage = metadata?.picture;

  const isPaper = item.kind === NARK_PAPER_KIND;
  const Icon = isPaper ? BookOpen : FileText;

  // Truncate abstract for card display
  const truncatedAbstract = item.abstract 
    ? item.abstract.length > 200 
      ? item.abstract.substring(0, 200) + '...'
      : item.abstract
    : item.content.substring(0, 200) + '...';

  return (
    <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => onViewDetails(item)}>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <Icon className="h-4 w-4 text-muted-foreground" />
              <Badge variant={isPaper ? "default" : "secondary"}>
                {isPaper ? "Academic Paper" : "Research Note"}
              </Badge>
              {item.category && (
                <Badge variant="outline">{item.category}</Badge>
              )}
            </div>
            <CardTitle className="text-lg line-clamp-2">{item.title}</CardTitle>
            {item.journal && (
              <CardDescription className="text-sm">
                Published in {item.journal}
              </CardDescription>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Abstract/Content Preview */}
        <div className="text-sm text-muted-foreground line-clamp-3">
          {truncatedAbstract}
        </div>

        {/* Author Information */}
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={profileImage} alt={displayName} />
            <AvatarFallback>{displayName.slice(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">{displayName}</span>
              {isPaper && item.author && item.author !== 'Unknown Author' && (
                <span className="text-sm text-muted-foreground">
                  • {item.author}
                </span>
              )}
            </div>
            {item.coAuthors && item.coAuthors.length > 0 && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Users className="h-3 w-3" />
                <span>+{item.coAuthors.length} co-authors</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" />
            <span>{formatDistanceToNow(item.timestamp * 1000, { addSuffix: true })}</span>
          </div>
        </div>

        {/* Keywords */}
        {item.keywords.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            <Tag className="h-3 w-3 text-muted-foreground" />
            {item.keywords.slice(0, 5).map((keyword, index) => (
              <Badge key={index} variant="outline" className="text-xs">
                {keyword}
              </Badge>
            ))}
            {item.keywords.length > 5 && (
              <span className="text-xs text-muted-foreground">
                +{item.keywords.length - 5} more
              </span>
            )}
          </div>
        )}

        {/* DOI if available */}
        {item.doi && (
          <div className="text-xs text-muted-foreground">
            DOI: {item.doi}
          </div>
        )}

        {/* Action Button */}
        <Button 
          variant="ghost" 
          size="sm" 
          className="w-full"
          onClick={(e) => {
            e.stopPropagation();
            onViewDetails(item);
          }}
        >
          View Details
        </Button>
      </CardContent>
    </Card>
  );
}