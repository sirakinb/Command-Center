# PRD: Validate

## Introduction

Validate is a peer-review platform where technical professionals validate AI-assisted work. Developers, security engineers, and architects can get expert co-signs on code, security implementations, and technical decisions made with AI assistance. The platform connects professionals who need validation with verified experts who can provide tiered review options—from quick sanity checks to deep technical audits.

## Goals

- Create a trusted network of verified technical experts
- Provide tiered validation options (quick check vs. deep review)
- Build credibility through multi-layered expert verification
- Launch with landing page + waitlist to gauge demand and build early community
- Focus exclusively on technical domains: code review, security, architecture

## User Stories

### US-001: Landing Page Hero Section
**Description:** As a visitor, I want to immediately understand what Validate offers so I can decide if it's relevant to me.

**Acceptance Criteria:**
- [ ] Hero headline communicates core value proposition
- [ ] Problem/agitation copy creates emotional resonance
- [ ] Clear visual hierarchy guides eye to CTA
- [ ] Mobile responsive design
- [ ] Verify in browser using dev-browser skill

### US-002: Waitlist Email Capture
**Description:** As an interested visitor, I want to join the waitlist so I can get early access when Validate launches.

**Acceptance Criteria:**
- [ ] Email input field with validation
- [ ] Submit button with loading state
- [ ] Success confirmation message after signup
- [ ] Emails stored (localStorage for MVP, database later)
- [ ] Error handling for invalid emails
- [ ] Verify in browser using dev-browser skill

### US-003: Social Proof Section
**Description:** As a visitor, I want to see proof that this is credible so I feel confident joining.

**Acceptance Criteria:**
- [ ] Display specific numbers (waitlist count, expert count)
- [ ] Show use case examples or testimonials
- [ ] Expert credential badges/verification indicators
- [ ] Verify in browser using dev-browser skill

### US-004: How It Works Section
**Description:** As a visitor, I want to understand the validation process so I know what to expect.

**Acceptance Criteria:**
- [ ] Clear 3-4 step process visualization
- [ ] Tiered options explained (quick check vs. deep review)
- [ ] Expert verification process mentioned
- [ ] Verify in browser using dev-browser skill

## Functional Requirements

- FR-1: Single-page landing with smooth scroll navigation
- FR-2: Email capture form with client-side validation
- FR-3: Waitlist signup stores email (localStorage MVP)
- FR-4: Responsive design (mobile, tablet, desktop)
- FR-5: Fast load time (<2s)
- FR-6: Copy follows direct response framework (Headline → Problem → Agitate → Credibility → Solution → Proof → CTA)

## Non-Goals (Out of Scope for MVP)

- No user authentication/accounts
- No payment processing
- No actual expert matching or review workflow
- No backend database (localStorage only)
- No expert onboarding flow
- No dashboard or user portal

## Design Considerations

- **Copy Framework:** THE SLIDE (Headline → Problem → Agitate → Credibility → Solution → Proof → CTA)
- **Tone:** "Smart friend who figured something out"
- **Rhythm:** Short. Then breathe. Land it.
- **Specificity:** Use real numbers ("2,847 developers" not "many users")
- **Emotional anchor:** Write from the emotional benefit backward

### Target Emotions:
- **Fear:** "What if my AI-generated code has a critical vulnerability?"
- **Relief:** "Finally, I can ship with confidence"
- **Trust:** "Verified experts with real credentials"

## Technical Considerations

- React + TypeScript (consistent with Command Center)
- CSS Modules for styling
- Motion library for animations
- No backend required for MVP (localStorage for waitlist)
- Deploy-ready static site

## Success Metrics

- Waitlist signups > 500 in first month
- Email capture conversion rate > 15%
- Bounce rate < 50%
- Time on page > 45 seconds

## Open Questions

- Should we segment waitlist by role (seeking validation vs. offering validation)?
- What specific credential verification APIs to integrate later?
- Pricing tiers for quick check vs. deep review?

---

## Copy Variations to Test

### Variation A: Fear-Forward
**Headline:** "Your AI wrote the code. But who's checking it?"
**Problem:** 73% of AI-generated code contains security vulnerabilities.
**Agitate:** One missed SQL injection. One exposed API key. That's all it takes.

### Variation B: Confidence-Forward
**Headline:** "Ship AI-assisted code with human-verified confidence"
**Problem:** AI is fast. But fast isn't the same as safe.
**Agitate:** You're moving faster than ever. But that nagging doubt? It's not going away.

### Variation C: Community-Forward
**Headline:** "The expert co-sign your AI code deserves"
**Problem:** AI doesn't know what it doesn't know. Neither do you.
**Agitate:** Stack Overflow is dead. ChatGPT hallucinates. You need a real expert.
