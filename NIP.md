# NARK Protocol - Nostr Academic Repository Kit

## Abstract

This document defines the NARK (NOSTR Academic Repository Kit) protocol extension for Nostr, enabling decentralized academic content preservation, peer review, and scholarly collaboration. NARK introduces specialized event kinds for academic papers, research data, peer reviews, citations, and other scholarly activities.

## Motivation

The academic publishing ecosystem faces challenges with centralization, high costs, and limited access. NARK leverages Nostr's decentralized architecture to create a censorship-resistant, permanently archived repository for academic content where researchers maintain ownership of their work.

## Event Kinds

NARK defines the following event kinds for academic content:

### Regular Events (Immutable)

| Kind | Description | NIP |
|------|-------------|-----|
| 8429 | Academic Citation | NARK |
| 8430 | Peer Review | NARK |
| 8432 | Academic Discussion | NARK |
| 8434 | Academic Question | NARK |

### Addressable Events (Replaceable)

| Kind | Description | NIP |
|------|-------------|-----|
| 31428 | Academic Paper | NARK |
| 31431 | Research Data | NARK |
| 31433 | Paper Update/Errata | NARK |
| 31435 | Mentorship Offer/Request | NARK |
| 31436 | Research Proposal | NARK |
| 31437 | Progress Report | NARK |
| 31438 | Citizen Science Project | NARK |
| 31439 | Media Summary | NARK |

### Standard Nostr Kinds Used

NARK also utilizes these standard Nostr event kinds:

- Kind 7: Reactions (NIP-25)
- Kind 8: Badge Awards (NIP-58)
- Kind 9734: Zap Requests (NIP-57)
- Kind 9735: Zap Receipts (NIP-57)
- Kind 30023: Long-form Content (NIP-23)
- Kind 30009: Badge Definitions (NIP-58)

## Event Schemas

### Academic Paper (Kind 31428)

**Required Tags:**
- `d`: Unique identifier for the paper
- `title`: Paper title (minimum 10 characters)
- `abstract`: Paper abstract (minimum 50 characters)
- `subject`: Academic subject/field
- `author`: Author name (multiple tags for co-authors, minimum 3 characters each)

**Optional Tags:**
- `doi`: Digital Object Identifier
- `journal`: Journal name
- `volume`: Journal volume
- `issue`: Journal issue
- `pages`: Page range
- `year`: Publication year
- `affiliation`: Author affiliations
- `funding`: Funding sources
- `keyword`: Keywords (multiple tags)
- `reference`: Referenced papers
- `p`: Co-author pubkeys

**Example:**
```json
{
  "kind": 31428,
  "content": "",
  "tags": [
    ["d", "quantum-computing-2024"],
    ["title", "Advances in Quantum Error Correction for NISQ Devices"],
    ["abstract", "This paper presents novel techniques for error correction in Noisy Intermediate-Scale Quantum (NISQ) devices..."],
    ["subject", "Quantum Computing"],
    ["author", "Dr. Alice Smith"],
    ["author", "Prof. Bob Johnson"],
    ["affiliation", "Quantum Research Institute"],
    ["keyword", "quantum computing"],
    ["keyword", "error correction"],
    ["doi", "10.1234/example.2024.001"],
    ["year", "2024"]
  ]
}
```

### Peer Review (Kind 8430)

**Required Tags:**
- `e`: Event ID of the paper being reviewed

**Required Content Structure:**
Must include at least 2 of the following structured elements:
- `methodology-assessment`: Assessment of research methodology
- `strengths`: Paper strengths
- `weaknesses`: Paper weaknesses  
- `recommendation`: accept | minor-revision | major-revision | reject

**Validation Rules:**
- Content must be at least 100 characters
- Authors and co-authors cannot review their own papers
- Must reference a valid paper event

**Example:**
```json
{
  "kind": 8430,
  "content": "This paper makes significant contributions to quantum error correction...\n\nmethodology-assessment: The experimental design is robust...\n\nstrengths: Novel approach, thorough analysis...\n\nweaknesses: Limited scalability discussion...\n\nrecommendation: minor-revision",
  "tags": [
    ["e", "paper_event_id_here"],
    ["confidence", "4"]
  ]
}
```

### Citation (Kind 8429)

**Required Tags:**
- `e`: Event ID of cited paper
- `context`: Citation context (minimum 20 characters)

**Optional Tags:**
- `section`: Section where cited
- `citation-type`: supporting | contradicting | extending | methodology | background

**Example:**
```json
{
  "kind": 8429,
  "content": "",
  "tags": [
    ["e", "cited_paper_event_id"],
    ["context", "Smith et al. demonstrated similar results in their quantum error correction experiments"],
    ["section", "Related Work"],
    ["citation-type", "supporting"]
  ]
}
```

### Research Data (Kind 31431)

**Required Tags:**
- `d`: Unique identifier
- `data-type`: Type of data
- `description`: Data description (minimum 30 characters)
- `e`: Related paper event ID

**Optional Tags:**
- `format`: Data format
- `size`: Data size
- `license`: Data license
- `access-url`: URL to access data
- `checksum`: Data integrity checksum

## Validation Rules

### Content Requirements

1. **Papers**: Minimum title (10 chars), abstract (50 chars), at least one author
2. **Reviews**: Minimum content (100 chars), structured feedback, no self-reviews
3. **Citations**: Valid paper reference, context (20 chars)
4. **Data**: Description (30 chars), related paper reference

### Rate Limits

NARK relays may implement the following rate limits per pubkey:

- General: 100 events per hour
- Papers: 5 per 24 hours
- Reviews: 10 per 24 hours
- Research Data: 10 per 24 hours
- Discussions: 50 per hour

### Duplicate Prevention

NARK relays implement content-based duplicate detection:

- **Papers**: Hash of normalized (title + authors + abstract[0:500])
- **Data**: Hash of normalized (data-type + description[0:500])

### Retention Policy

NARK events are permanently archived:
- Kind 5 (deletion requests) are rejected
- Events with expiration tags (NIP-40) are rejected
- All academic content is preserved indefinitely

## User Roles

NARK supports different user roles through pubkey-based identification:

1. **Researchers**: Publish papers, own their work
2. **Peer Reviewers**: Provide reviews, build reputation
3. **Students**: Access research, participate in discussions
4. **Research Investors**: Fund research via Lightning zaps
5. **Citizen Scientists**: Contribute data and observations
6. **Journalists**: Access primary sources, verify claims

## Relay Implementation

NARK-compliant relays should:

1. **Accept only academic event kinds** listed in this document
2. **Validate events** according to the schemas defined
3. **Prevent conflicts of interest** in peer review
4. **Implement duplicate detection** for papers and data
5. **Permanently archive** all accepted events
6. **Provide policy endpoint** at `/policies` for rate limits and requirements

## Client Implementation

NARK clients should:

1. **Validate events client-side** before submission
2. **Display academic content** with appropriate formatting
3. **Support Lightning payments** for research funding
4. **Handle NARK-specific errors** (rate limits, duplicates, conflicts)
5. **Connect to NARK relays** by default

## Security Considerations

1. **Author Verification**: Use NIP-05 identifiers for author verification
2. **Content Integrity**: Events are signed with author's private key
3. **Conflict Prevention**: Automated blocking of self-reviews
4. **Permanent Record**: No deletion ensures accountability

## Future Extensions

Potential future additions to the NARK protocol:

- Decentralized peer review assignments
- Academic reputation scoring system
- Integration with ORCID and DOI systems
- LaTeX rendering support
- Automated plagiarism detection
- Grant management workflows

## Reference Implementation

- **Relay**: [NARK Archival Relay](https://github.com/connorslagle/nark-archival)
- **Client**: [NARK Client](https://github.com/connorslagle/nark-client)

## Acknowledgments

NARK builds upon the Nostr protocol and various NIPs including NIP-23 (long-form content), NIP-57 (Lightning zaps), and NIP-58 (badges).