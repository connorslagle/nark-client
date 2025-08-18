/**
 * NARK Academic Types
 * 
 * TypeScript interfaces for NARK academic content on Nostr
 */

import type { NostrEvent } from '@nostrify/nostrify';

// Academic Paper interface (Kind 31428)
export interface AcademicPaper {
  title: string;
  abstract: string;
  authors: string[];
  subject: string;
  keywords?: string[];
  doi?: string;
  journal?: string;
  volume?: string;
  issue?: string;
  pages?: string;
  year?: string;
  affiliations?: string[];
  funding?: string[];
  references?: string[];
}

// Peer Review interface (Kind 8430)
export interface PeerReview {
  paperEventId: string;  // Event ID of the paper being reviewed
  content: string;       // Review content (min 100 chars)
  methodology?: string;  // Methodology assessment
  strengths?: string[];  // Paper strengths
  weaknesses?: string[]; // Paper weaknesses
  recommendation?: 'accept' | 'minor-revision' | 'major-revision' | 'reject';
  confidence?: number;   // Reviewer confidence (1-5)
}

// Citation interface (Kind 8429)
export interface Citation {
  citedPaperEventId: string; // Event ID of cited paper
  context: string;           // Context of citation (min 20 chars)
  section?: string;          // Section where cited
  citationType?: 'supporting' | 'contradicting' | 'extending' | 'methodology' | 'background';
}

// Research Data interface (Kind 31431)
export interface ResearchData {
  dataType: string;         // Type of data
  description: string;      // Description (min 30 chars)
  relatedPaperEventId: string; // Related paper event ID
  format?: string;          // Data format
  size?: string;            // Data size
  license?: string;         // Data license
  accessUrl?: string;       // URL to access data
  checksum?: string;        // Data integrity checksum
}

// Academic Discussion interface (Kind 8432)
export interface AcademicDiscussion {
  topic: string;
  content: string;
  referencedPapers?: string[]; // Event IDs of referenced papers
  tags?: string[];
}

// Academic Question interface (Kind 8434)
export interface AcademicQuestion {
  question: string;
  field?: string;
  context?: string;
  tags?: string[];
}

// Research Proposal interface (Kind 31436)
export interface ResearchProposal {
  title: string;
  abstract: string;
  objectives: string[];
  methodology: string;
  timeline?: string;
  budget?: string;
  fundingTarget?: number; // In sats for Lightning funding
  milestones?: string[];
}

// Progress Report interface (Kind 31437)
export interface ProgressReport {
  projectId: string;      // Event ID of proposal or project
  period: string;         // Reporting period
  achievements: string[];
  challenges?: string[];
  nextSteps?: string[];
  completionPercentage?: number;
}

// Citizen Science Project interface (Kind 31438)
export interface CitizenScienceProject {
  title: string;
  description: string;
  objectives: string[];
  participationInstructions: string;
  dataCollectionProtocol?: string;
  requiredTools?: string[];
  location?: string;
  duration?: string;
}

// Media Summary interface (Kind 31439)
export interface MediaSummary {
  paperEventId: string;   // Original paper event ID
  title: string;
  summary: string;        // Lay summary
  keyFindings: string[];
  implications?: string;
  visualsUrl?: string[];  // URLs to infographics/visuals
}

// Mentorship interface (Kind 31435)
export interface Mentorship {
  type: 'offer' | 'request';
  field: string;
  description: string;
  expertise?: string[];
  availability?: string;
  preferredFormat?: 'chat' | 'video' | 'in-person' | 'async';
}

// Paper Update interface (Kind 31433)
export interface PaperUpdate {
  originalPaperEventId: string;
  updateType: 'errata' | 'addendum' | 'retraction' | 'new-version';
  description: string;
  changes?: string[];
  reason?: string;
}

// Helper type guards
export function isAcademicPaperEvent(event: NostrEvent): boolean {
  return event.kind === 31428;
}

export function isPeerReviewEvent(event: NostrEvent): boolean {
  return event.kind === 8430;
}

export function isCitationEvent(event: NostrEvent): boolean {
  return event.kind === 8429;
}

export function isResearchDataEvent(event: NostrEvent): boolean {
  return event.kind === 31431;
}

// Tag helper functions
export function getTagValue(event: NostrEvent, tagName: string): string | undefined {
  const tag = event.tags.find(([name]) => name === tagName);
  return tag?.[1];
}

export function getTagValues(event: NostrEvent, tagName: string): string[] {
  return event.tags
    .filter(([name]) => name === tagName)
    .map(tag => tag[1])
    .filter(Boolean);
}

// Rate limit information
export interface NARKRateLimits {
  general: string;        // e.g., "100 events per 1h"
  papers: string;         // e.g., "5 per 24h"
  reviews: string;        // e.g., "10 per 24h"
  data: string;          // e.g., "10 per 24h"
  discussions: string;    // e.g., "50 per 1h"
}

// Policy information from relay
export interface NARKPolicies {
  rate_limits: NARKRateLimits;
  content_requirements: {
    papers: string[];
    reviews: string[];
    citations: string[];
    data: string[];
  };
  duplicate_prevention: string;
  retention_policy: string;
}

// User roles in NARK ecosystem
export type NARKUserRole = 
  | 'researcher'        // Publishes papers, owns their work
  | 'peer_reviewer'     // Provides reviews, builds reputation
  | 'student'          // Accesses research, participates in discussions
  | 'research_investor' // Funds research via Lightning zaps
  | 'citizen_scientist' // Contributes data and observations
  | 'journalist';      // Accesses primary sources, verifies claims