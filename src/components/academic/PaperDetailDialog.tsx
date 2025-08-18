import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { 
  BookOpen, 
  FileText, 
  Calendar, 
  Tag, 
  ExternalLink, 
  Copy,
  Share2,
  MessageSquare,
  Zap
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useAuthor } from '@/hooks/useAuthor';
import { genUserName } from '@/lib/genUserName';
import { NoteContent } from '@/components/NoteContent';
import { useToast } from '@/hooks/useToast';
import { nip19 } from 'nostr-tools';
import type { ResearchFeedItem } from '@/hooks/useResearchFeed';
import { NARK_PAPER_KIND } from '@/lib/nark/kinds';

interface PaperDetailDialogProps {
  item: ResearchFeedItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PaperDetailDialog({ item, open, onOpenChange }: PaperDetailDialogProps) {
  const { toast } = useToast();
  const author = useAuthor(item?.authorPubkey || '');
  const metadata = author.data?.metadata;
  const displayName = metadata?.name || metadata?.display_name || genUserName(item?.authorPubkey || '');
  const profileImage = metadata?.picture;

  if (!item) return null;

  const isPaper = item.kind === NARK_PAPER_KIND;
  const Icon = isPaper ? BookOpen : FileText;

  const handleCopyId = () => {
    const naddr = isPaper && item.event ? nip19.naddrEncode({
      identifier: item.event.tags.find(([name]) => name === 'd')?.[1] || '',
      pubkey: item.authorPubkey,
      kind: item.kind,
    }) : item.id;
    
    navigator.clipboard.writeText(naddr);
    toast({
      title: "Copied!",
      description: "Event ID copied to clipboard",
    });
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: item.title,
        text: item.abstract || item.content.substring(0, 200),
        url: window.location.href,
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <Icon className="h-5 w-5 text-muted-foreground" />
                <Badge variant={isPaper ? "default" : "secondary"}>
                  {isPaper ? "Academic Paper" : "Research Note"}
                </Badge>
                {item.category && (
                  <Badge variant="outline">{item.category}</Badge>
                )}
              </div>
              <DialogTitle className="text-xl">{item.title}</DialogTitle>
              {item.journal && (
                <DialogDescription>
                  Published in {item.journal}
                </DialogDescription>
              )}
            </div>
          </div>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh] pr-4">
          <div className="space-y-6">
            {/* Author Information */}
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src={profileImage} alt={displayName} />
                <AvatarFallback>{displayName.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="font-medium">{displayName}</div>
                {isPaper && item.author && item.author !== 'Unknown Author' && (
                  <div className="text-sm text-muted-foreground">
                    {item.author}
                    {item.coAuthors && item.coAuthors.length > 0 && (
                      <span> • with {item.coAuthors.join(', ')}</span>
                    )}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>{formatDistanceToNow(item.timestamp * 1000, { addSuffix: true })}</span>
              </div>
            </div>

            <Separator />

            {/* Abstract or Content */}
            {item.abstract && (
              <div className="space-y-2">
                <h3 className="font-semibold">Abstract</h3>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {item.abstract}
                </p>
              </div>
            )}

            {/* Research Note Specific Sections */}
            {!isPaper && (
              <>
                {item.hypothesis && (
                  <div className="space-y-2">
                    <h3 className="font-semibold">Hypothesis</h3>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                      {item.hypothesis}
                    </p>
                  </div>
                )}

                {item.methodology && (
                  <div className="space-y-2">
                    <h3 className="font-semibold">Methodology</h3>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                      {item.methodology}
                    </p>
                  </div>
                )}

                {item.findings && (
                  <div className="space-y-2">
                    <h3 className="font-semibold">Findings</h3>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                      {item.findings}
                    </p>
                  </div>
                )}
              </>
            )}

            {/* Full Content */}
            {item.content && !item.abstract && (
              <div className="space-y-2">
                <h3 className="font-semibold">Content</h3>
                <div className="text-sm">
                  <NoteContent event={item.event} />
                </div>
              </div>
            )}

            {/* Keywords */}
            {item.keywords.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-semibold flex items-center gap-2">
                  <Tag className="h-4 w-4" />
                  Keywords
                </h3>
                <div className="flex flex-wrap gap-2">
                  {item.keywords.map((keyword, index) => (
                    <Badge key={index} variant="secondary">
                      {keyword}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* DOI and External Links */}
            {item.doi && (
              <div className="space-y-2">
                <h3 className="font-semibold">References</h3>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="font-mono text-xs">
                    DOI: {item.doi}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => window.open(`https://doi.org/${item.doi}`, '_blank')}
                  >
                    <ExternalLink className="h-3 w-3 mr-1" />
                    Open
                  </Button>
                </div>
              </div>
            )}

            <Separator />

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={handleCopyId}>
                <Copy className="h-4 w-4 mr-2" />
                Copy ID
              </Button>
              <Button variant="outline" size="sm" onClick={handleShare}>
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
              <Button variant="outline" size="sm">
                <MessageSquare className="h-4 w-4 mr-2" />
                Comment
              </Button>
              <Button variant="outline" size="sm">
                <Zap className="h-4 w-4 mr-2" />
                Zap
              </Button>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}