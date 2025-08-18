import { useNostr } from '@nostrify/react';
import { useQuery } from '@tanstack/react-query';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { NARK_PAPER_KIND } from '@/lib/nark/kinds';
import { getTagValue, getTagValues } from '@/lib/nark/types';
import type { NostrEvent } from '@nostrify/nostrify';

// Research Note kind from existing implementation
const RESEARCH_NOTE_KIND = 34007;

export interface ResearchFeedItem {
  id: string;
  kind: number;
  event: NostrEvent;
  title: string;
  abstract?: string;
  content: string;
  author: string;
  authorPubkey: string;
  keywords: string[];
  category?: string;
  timestamp: number;
  // NARK paper specific fields
  doi?: string;
  journal?: string;
  coAuthors?: string[];
  // Research note specific fields
  hypothesis?: string;
  methodology?: string;
  findings?: string;
}

/**
 * Hook to fetch research feed items (papers and notes) from the user and their follows
 */
export function useResearchFeed(limit = 10) {
  const { nostr } = useNostr();
  const { user } = useCurrentUser();

  return useQuery({
    queryKey: ['research-feed', user?.pubkey, limit],
    queryFn: async (c) => {
      if (!user) {
        return [];
      }

      const signal = AbortSignal.any([c.signal, AbortSignal.timeout(3000)]);

      // Get the user's contact list to find who they follow
      const contactsEvents = await nostr.query(
        [{ kinds: [3], authors: [user.pubkey], limit: 1 }],
        { signal }
      );

      // Extract followed pubkeys from the contact list
      const followedPubkeys = new Set<string>([user.pubkey]); // Include self
      if (contactsEvents.length > 0) {
        const contactEvent = contactsEvents[0];
        contactEvent.tags
          .filter(([tagName]) => tagName === 'p')
          .forEach(([_, pubkey]) => {
            if (pubkey) followedPubkeys.add(pubkey);
          });
      }

      // Fetch both NARK papers and research notes from followed users
      const events = await nostr.query(
        [{
          kinds: [NARK_PAPER_KIND, RESEARCH_NOTE_KIND],
          authors: Array.from(followedPubkeys),
          limit: limit * 2, // Fetch more to account for filtering
        }],
        { signal }
      );

      // Transform events into feed items
      const feedItems: ResearchFeedItem[] = events.map(event => {
        const baseItem = {
          id: event.id,
          kind: event.kind,
          event,
          authorPubkey: event.pubkey,
          timestamp: event.created_at,
          content: event.content,
        };

        if (event.kind === NARK_PAPER_KIND) {
          // Parse NARK academic paper
          const title = getTagValue(event, 'title') || 'Untitled Paper';
          const abstract = getTagValue(event, 'abstract');
          const authors = getTagValues(event, 'author');
          const subject = getTagValue(event, 'subject');
          const keywords = getTagValues(event, 'keyword');
          const doi = getTagValue(event, 'doi');
          const journal = getTagValue(event, 'journal');

          return {
            ...baseItem,
            title,
            abstract,
            author: authors[0] || 'Unknown Author',
            coAuthors: authors.slice(1),
            keywords,
            category: subject,
            doi,
            journal,
          } as ResearchFeedItem;
        } else {
          // Parse research note (kind 34007)
          // Extract title from content (assumes markdown format with # Title)
          const titleMatch = event.content.match(/^#\s+(.+)$/m);
          const title = getTagValue(event, 'title') || titleMatch?.[1] || 'Untitled Note';
          
          // Extract category from content or tags
          const categoryMatch = event.content.match(/\*\*Category:\*\*\s*(.+)$/m);
          const category = getTagValue(event, 'category') || categoryMatch?.[1];
          
          // Get keywords from t tags
          const keywords = event.tags
            .filter(([name]) => name === 't')
            .map(([_, keyword]) => keyword)
            .filter(Boolean);

          // Extract structured sections from content
          const hypothesisMatch = event.content.match(/## Hypothesis\n\n([\s\S]*?)(?=\n##|\n\*\*|$)/);
          const methodologyMatch = event.content.match(/## Methodology\n\n([\s\S]*?)(?=\n##|\n\*\*|$)/);
          const findingsMatch = event.content.match(/## Findings\n\n([\s\S]*?)(?=\n##|\n\*\*|$)/);
          const notesMatch = event.content.match(/## Notes\n\n([\s\S]*?)(?=\n##|\n\*\*|$)/);

          // For abstract, use the notes section or a truncated version of content
          const abstract = notesMatch?.[1]?.trim() || 
                          event.content.substring(0, 300).replace(/^#.*\n/, '').trim();

          return {
            ...baseItem,
            title,
            abstract,
            author: 'Research Note', // Will be replaced with actual author name
            keywords,
            category,
            hypothesis: getTagValue(event, 'hypothesis') || hypothesisMatch?.[1]?.trim(),
            methodology: getTagValue(event, 'methodology') || methodologyMatch?.[1]?.trim(),
            findings: findingsMatch?.[1]?.trim(),
          } as ResearchFeedItem;
        }
      });

      // Sort by timestamp (newest first) and limit
      return feedItems
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, limit);
    },
    enabled: !!user,
    staleTime: 30000, // Consider data stale after 30 seconds
  });
}