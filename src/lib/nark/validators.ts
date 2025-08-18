/**
 * NARK Academic Event Validators
 * 
 * Client-side validation for NARK academic events before submission to relay
 * Mirrors the validation logic from the NARK archival relay
 */

import type { NostrEvent } from '@nostrify/nostrify';
import {
  NARK_PAPER_KIND,
  NARK_REVIEW_KIND,
  NARK_CITATION_KIND,
  NARK_DATA_KIND,
  NARK_DISCUSSION_KIND,
  NARK_QUESTION_KIND,
  requiresDTag,
} from './kinds';
import { getTagValue, getTagValues } from './types';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Validates an academic paper event (Kind 31428)
 */
export function validateAcademicPaper(event: NostrEvent): ValidationResult {
  const errors: string[] = [];

  if (event.kind !== NARK_PAPER_KIND) {
    errors.push(`Invalid kind: expected ${NARK_PAPER_KIND}, got ${event.kind}`);
  }

  // Required tags
  const title = getTagValue(event, 'title');
  const abstract = getTagValue(event, 'abstract');
  const subject = getTagValue(event, 'subject');
  const authors = getTagValues(event, 'author');
  const dTag = getTagValue(event, 'd');

  if (!dTag || dTag.trim() === '') {
    errors.push('Missing or empty d tag (required for addressable events)');
  }

  if (!title || title.length < 10) {
    errors.push('Title must be at least 10 characters');
  }

  if (!abstract || abstract.length < 50) {
    errors.push('Abstract must be at least 50 characters');
  }

  if (!subject || subject.trim() === '') {
    errors.push('Subject tag is required');
  }

  if (!authors || authors.length === 0) {
    errors.push('At least one author is required');
  } else {
    authors.forEach((author, index) => {
      if (author.length < 3) {
        errors.push(`Author ${index + 1} must be at least 3 characters`);
      }
    });
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validates a peer review event (Kind 8430)
 */
export function validatePeerReview(event: NostrEvent, reviewerPubkey?: string): ValidationResult {
  const errors: string[] = [];

  if (event.kind !== NARK_REVIEW_KIND) {
    errors.push(`Invalid kind: expected ${NARK_REVIEW_KIND}, got ${event.kind}`);
  }

  // Required: reference to paper
  const paperRef = getTagValue(event, 'e');
  if (!paperRef) {
    errors.push('Review must reference a paper via e tag');
  }

  // Content validation
  if (!event.content || event.content.length < 100) {
    errors.push('Review content must be at least 100 characters');
  }

  // Check for structured feedback
  const hasMethodologyAssessment = event.content.includes('methodology-assessment:') || 
                                  getTagValue(event, 'methodology-assessment');
  const hasStrengths = event.content.includes('strengths:') || 
                      getTagValue(event, 'strengths');
  const hasWeaknesses = event.content.includes('weaknesses:') || 
                       getTagValue(event, 'weaknesses');
  const hasRecommendation = event.content.includes('recommendation:') || 
                           getTagValue(event, 'recommendation');

  const structuredElements = [
    hasMethodologyAssessment,
    hasStrengths,
    hasWeaknesses,
    hasRecommendation,
  ].filter(Boolean).length;

  if (structuredElements < 2) {
    errors.push('Review must include at least 2 structured elements (methodology-assessment, strengths, weaknesses, recommendation)');
  }

  // Conflict of interest check (if we have the reviewer's pubkey)
  if (reviewerPubkey && event.pubkey === reviewerPubkey) {
    // This would need to check against the paper's authors
    // For now, we'll note this needs server-side validation
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validates a citation event (Kind 8429)
 */
export function validateCitation(event: NostrEvent): ValidationResult {
  const errors: string[] = [];

  if (event.kind !== NARK_CITATION_KIND) {
    errors.push(`Invalid kind: expected ${NARK_CITATION_KIND}, got ${event.kind}`);
  }

  const citedPaper = getTagValue(event, 'e');
  const context = getTagValue(event, 'context') || event.content;

  if (!citedPaper) {
    errors.push('Citation must reference a paper via e tag');
  }

  if (!context || context.length < 20) {
    errors.push('Citation context must be at least 20 characters');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validates a research data event (Kind 31431)
 */
export function validateResearchData(event: NostrEvent): ValidationResult {
  const errors: string[] = [];

  if (event.kind !== NARK_DATA_KIND) {
    errors.push(`Invalid kind: expected ${NARK_DATA_KIND}, got ${event.kind}`);
  }

  const dTag = getTagValue(event, 'd');
  const dataType = getTagValue(event, 'data-type');
  const description = getTagValue(event, 'description') || event.content;
  const relatedPaper = getTagValue(event, 'e');

  if (!dTag || dTag.trim() === '') {
    errors.push('Missing or empty d tag (required for addressable events)');
  }

  if (!dataType || dataType.trim() === '') {
    errors.push('Data type is required');
  }

  if (!description || description.length < 30) {
    errors.push('Description must be at least 30 characters');
  }

  if (!relatedPaper) {
    errors.push('Research data must reference a related paper via e tag');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validates an academic discussion event (Kind 8432)
 */
export function validateDiscussion(event: NostrEvent): ValidationResult {
  const errors: string[] = [];

  if (event.kind !== NARK_DISCUSSION_KIND) {
    errors.push(`Invalid kind: expected ${NARK_DISCUSSION_KIND}, got ${event.kind}`);
  }

  if (!event.content || event.content.length < 10) {
    errors.push('Discussion content must be at least 10 characters');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validates an academic question event (Kind 8434)
 */
export function validateQuestion(event: NostrEvent): ValidationResult {
  const errors: string[] = [];

  if (event.kind !== NARK_QUESTION_KIND) {
    errors.push(`Invalid kind: expected ${NARK_QUESTION_KIND}, got ${event.kind}`);
  }

  if (!event.content || event.content.length < 10) {
    errors.push('Question must be at least 10 characters');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validates any addressable event has required d tag
 */
export function validateAddressableEvent(event: NostrEvent): ValidationResult {
  const errors: string[] = [];

  if (requiresDTag(event.kind)) {
    const dTag = getTagValue(event, 'd');
    if (!dTag || dTag.trim() === '') {
      errors.push('Addressable events (kind 30000-39999) must have a non-empty d tag');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Main validation function that routes to specific validators
 */
export function validateNARKEvent(event: NostrEvent): ValidationResult {
  // First check if it needs a d tag
  if (requiresDTag(event.kind)) {
    const addressableResult = validateAddressableEvent(event);
    if (!addressableResult.valid) {
      return addressableResult;
    }
  }

  // Route to specific validator based on kind
  switch (event.kind) {
    case NARK_PAPER_KIND:
      return validateAcademicPaper(event);
    case NARK_REVIEW_KIND:
      return validatePeerReview(event);
    case NARK_CITATION_KIND:
      return validateCitation(event);
    case NARK_DATA_KIND:
      return validateResearchData(event);
    case NARK_DISCUSSION_KIND:
      return validateDiscussion(event);
    case NARK_QUESTION_KIND:
      return validateQuestion(event);
    default:
      // For other NARK kinds, just ensure basic structure
      return {
        valid: true,
        errors: [],
      };
  }
}

/**
 * Checks if an event would be accepted by NARK relay
 */
export function isNARKCompliant(event: NostrEvent): boolean {
  const result = validateNARKEvent(event);
  return result.valid;
}

/**
 * Generate a content hash for duplicate detection
 * Used for papers and research data
 */
export function generateContentHash(event: NostrEvent): string | null {
  if (event.kind === NARK_PAPER_KIND) {
    const title = getTagValue(event, 'title')?.toLowerCase().trim() || '';
    const authors = getTagValues(event, 'author')
      .map(a => a.toLowerCase().trim())
      .sort()
      .join(',');
    const abstractStart = (getTagValue(event, 'abstract') || '').substring(0, 500).toLowerCase().trim();
    
    if (title && authors && abstractStart) {
      return `paper:${title}:${authors}:${abstractStart}`;
    }
  } else if (event.kind === NARK_DATA_KIND) {
    const dataType = getTagValue(event, 'data-type')?.toLowerCase().trim() || '';
    const description = (getTagValue(event, 'description') || event.content || '')
      .substring(0, 500)
      .toLowerCase()
      .trim();
    
    if (dataType && description) {
      return `data:${dataType}:${description}`;
    }
  }
  
  return null;
}

/**
 * Check if a user can review a paper
 * (Authors and co-authors cannot review their own papers)
 */
export async function canUserReviewPaper(
  reviewerPubkey: string,
  paperEvent: NostrEvent
): Promise<boolean> {
  // Check if reviewer is the paper author
  if (paperEvent.pubkey === reviewerPubkey) {
    return false;
  }

  // Check if reviewer is a co-author
  const coauthorPubkeys = getTagValues(paperEvent, 'p');
  if (coauthorPubkeys.includes(reviewerPubkey)) {
    return false;
  }

  return true;
}