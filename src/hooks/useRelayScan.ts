import { useState, useCallback } from 'react';
import { useNostr } from '@nostrify/react';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useAppContext } from '@/hooks/useAppContext';
import { useToast } from '@/hooks/useToast';
import { NARK_PAPER_KIND, NARK_ACADEMIC_KINDS } from '@/lib/nark/kinds';
import { getTagValue, getTagValues } from '@/lib/nark/types';
import type { ResearchFeedItem } from './useResearchFeed';

// Research Note kind from existing implementation
const RESEARCH_NOTE_KIND = 34007;

export interface ScanProgress {
  isScanning: boolean;
  eventsFound: number;
  followsChecked: number;
  totalFollows: number;
}

/**
 * Hook to scan the selected relay for academic content from followed users
 */
export function useRelayScan() {
  const { nostr } = useNostr();
  const { user } = useCurrentUser();
  const { config } = useAppContext();
  const { toast } = useToast();
  const [scanProgress, setScanProgress] = useState<ScanProgress>({
    isScanning: false,
    eventsFound: 0,
    followsChecked: 0,
    totalFollows: 0,
  });
  const [scannedItems, setScannedItems] = useState<ResearchFeedItem[]>([]);

  const scanRelay = useCallback(async (limit = 100) => {
    if (!user) {
      toast({
        title: "Not logged in",
        description: "Please log in to scan relays",
        variant: "destructive",
      });
      return [];
    }

    setScanProgress({
      isScanning: true,
      eventsFound: 0,
      followsChecked: 0,
      totalFollows: 0,
    });

    try {
      const signal = AbortSignal.timeout(10000); // 10 second timeout for scan

      // First, get the user's contact list to find who they follow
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

      setScanProgress(prev => ({
        ...prev,
        totalFollows: followedPubkeys.size,
      }));

      // Scan for all academic content kinds from followed users
      // Include both NARK kinds and research notes
      const allKinds = [...NARK_ACADEMIC_KINDS, RESEARCH_NOTE_KIND];
      
      toast({
        title: "Scanning relay",
        description: `Searching for academic content from ${followedPubkeys.size} followed users...`,
      });

      // Query the relay for academic events
      const events = await nostr.query(
        [{
          kinds: allKinds,
          authors: Array.from(followedPubkeys),
          limit: limit,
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
        } else if (event.kind === RESEARCH_NOTE_KIND) {
          // Parse research note
          const titleMatch = event.content.match(/^#\s+(.+)$/m);
          const title = getTagValue(event, 'title') || titleMatch?.[1] || 'Untitled Note';
          
          const categoryMatch = event.content.match(/\*\*Category:\*\*\s*(.+)$/m);
          const category = getTagValue(event, 'category') || categoryMatch?.[1];
          
          const keywords = event.tags
            .filter(([name]) => name === 't')
            .map(([_, keyword]) => keyword)
            .filter(Boolean);

          const hypothesisMatch = event.content.match(/## Hypothesis\n\n([\s\S]*?)(?=\n##|\n\*\*|$)/);
          const methodologyMatch = event.content.match(/## Methodology\n\n([\s\S]*?)(?=\n##|\n\*\*|$)/);
          const findingsMatch = event.content.match(/## Findings\n\n([\s\S]*?)(?=\n##|\n\*\*|$)/);
          const notesMatch = event.content.match(/## Notes\n\n([\s\S]*?)(?=\n##|\n\*\*|$)/);

          const abstract = notesMatch?.[1]?.trim() || 
                          event.content.substring(0, 300).replace(/^#.*\n/, '').trim();

          return {
            ...baseItem,
            title,
            abstract,
            author: 'Research Note',
            keywords,
            category,
            hypothesis: getTagValue(event, 'hypothesis') || hypothesisMatch?.[1]?.trim(),
            methodology: getTagValue(event, 'methodology') || methodologyMatch?.[1]?.trim(),
            findings: findingsMatch?.[1]?.trim(),
          } as ResearchFeedItem;
        } else {
          // Handle other NARK academic kinds with basic parsing
          const title = getTagValue(event, 'title') || 
                       getTagValue(event, 'name') || 
                       `Academic Content (Kind ${event.kind})`;
          const description = getTagValue(event, 'description') || 
                            getTagValue(event, 'abstract') ||
                            event.content.substring(0, 300);
          const keywords = event.tags
            .filter(([name]) => name === 't')
            .map(([_, keyword]) => keyword)
            .filter(Boolean);

          return {
            ...baseItem,
            title,
            abstract: description,
            author: 'Academic Content',
            keywords,
            category: getTagValue(event, 'category') || getTagValue(event, 'subject'),
          } as ResearchFeedItem;
        }
      });

      // Sort by timestamp (newest first)
      const sortedItems = feedItems.sort((a, b) => b.timestamp - a.timestamp);

      setScanProgress({
        isScanning: false,
        eventsFound: sortedItems.length,
        followsChecked: followedPubkeys.size,
        totalFollows: followedPubkeys.size,
      });

      setScannedItems(sortedItems);

      toast({
        title: "Scan complete",
        description: `Found ${sortedItems.length} academic items from ${followedPubkeys.size} followed users`,
      });

      return sortedItems;
    } catch (error) {
      console.error('Relay scan error:', error);
      setScanProgress({
        isScanning: false,
        eventsFound: 0,
        followsChecked: 0,
        totalFollows: 0,
      });
      
      toast({
        title: "Scan failed",
        description: error instanceof Error ? error.message : "Failed to scan relay",
        variant: "destructive",
      });
      
      return [];
    }
  }, [user, nostr, toast]);

  const clearScan = useCallback(() => {
    setScannedItems([]);
    setScanProgress({
      isScanning: false,
      eventsFound: 0,
      followsChecked: 0,
      totalFollows: 0,
    });
  }, []);

  return {
    scanRelay,
    clearScan,
    scanProgress,
    scannedItems,
    currentRelay: config.relayUrl,
  };
}