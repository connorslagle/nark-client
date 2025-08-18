/**
 * NARK Academic Event Kinds
 * 
 * These event kinds are specific to the NARK (NOSTR Academic Repository Kit) protocol
 * for academic content on Nostr. They align with the NARK archival relay specifications.
 */

// Regular Events (1000-9999) - Immutable, stored permanently
export const NARK_CITATION_KIND = 8429;      // Academic citations referencing papers
export const NARK_REVIEW_KIND = 8430;        // Peer reviews of academic papers
export const NARK_DISCUSSION_KIND = 8432;    // Academic discussions and threads
export const NARK_QUESTION_KIND = 8434;      // Academic questions and Q&A

// Addressable Events (30000-39999) - Replaceable by pubkey+kind+d-tag
export const NARK_PAPER_KIND = 31428;        // Academic papers with full metadata
export const NARK_DATA_KIND = 31431;         // Research data and datasets
export const NARK_PAPER_UPDATE_KIND = 31433; // Paper version updates/errata
export const NARK_MENTORSHIP_KIND = 31435;   // Mentorship offers and requests
export const NARK_PROPOSAL_KIND = 31436;     // Research funding proposals
export const NARK_PROGRESS_KIND = 31437;     // Research progress reports
export const NARK_CITIZEN_PROJ_KIND = 31438; // Citizen science projects
export const NARK_MEDIA_SUMMARY_KIND = 31439; // Media summaries of research

// Standard Nostr kinds also used by NARK
export const REACTION_KIND = 7;              // NIP-25 reactions
export const BADGE_AWARD_KIND = 8;           // NIP-58 badge awards
export const ZAP_REQUEST_KIND = 9734;        // NIP-57 zap requests
export const ZAP_RECEIPT_KIND = 9735;        // NIP-57 zap receipts
export const LONG_FORM_KIND = 30023;         // NIP-23 long-form content
export const BADGE_DEFINITION_KIND = 30009;  // NIP-58 badge definitions

// Collections of kinds for filtering
export const NARK_ACADEMIC_KINDS = [
  NARK_CITATION_KIND,
  NARK_REVIEW_KIND,
  NARK_DISCUSSION_KIND,
  NARK_QUESTION_KIND,
  NARK_PAPER_KIND,
  NARK_DATA_KIND,
  NARK_PAPER_UPDATE_KIND,
  NARK_MENTORSHIP_KIND,
  NARK_PROPOSAL_KIND,
  NARK_PROGRESS_KIND,
  NARK_CITIZEN_PROJ_KIND,
  NARK_MEDIA_SUMMARY_KIND,
];

export const NARK_REGULAR_KINDS = [
  NARK_CITATION_KIND,
  NARK_REVIEW_KIND,
  NARK_DISCUSSION_KIND,
  NARK_QUESTION_KIND,
];

export const NARK_ADDRESSABLE_KINDS = [
  NARK_PAPER_KIND,
  NARK_DATA_KIND,
  NARK_PAPER_UPDATE_KIND,
  NARK_MENTORSHIP_KIND,
  NARK_PROPOSAL_KIND,
  NARK_PROGRESS_KIND,
  NARK_CITIZEN_PROJ_KIND,
  NARK_MEDIA_SUMMARY_KIND,
];

// Helper functions
export function isNARKKind(kind: number): boolean {
  return NARK_ACADEMIC_KINDS.includes(kind);
}

export function isNARKAddressableKind(kind: number): boolean {
  return NARK_ADDRESSABLE_KINDS.includes(kind);
}

export function requiresDTag(kind: number): boolean {
  return kind >= 30000 && kind < 40000;
}