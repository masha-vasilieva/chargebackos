---
title: Proof of intent is arriving. Proof of outcome isn't.
date: 2026-11-30
summary: Verifiable Intent, AP2, Amex and Visa now record what a person authorized. None of them records what happened after payment.
---

In 2026 the card industry agreed on a shared problem: when an agent buys
something, nobody can easily prove what the person actually asked for. This year
brought a run of answers.

- **Mastercard Verifiable Intent** (5 March, co-developed with Google). A
  "tamper-resistant record of what a user authorised" when an agent acts. It
  links the cardholder, their instructions and the agent's interaction with the
  retailer. The spec is open source and aligned with Google's AP2 and UCP.
- **Google's Agent Payments Protocol (AP2).** Signed mandates: an Intent Mandate
  (conditions under which the agent may buy), a Cart Mandate (exact items and
  prices), a Payment Mandate (the authorization).
- **Visa Core Rules section 4.1.23.** Agent providers must capture a
  "Cardholder-defined payment instruction" and state when it expires. They must
  use "only the Cardholder-defined criteria" when buying, and keep consent
  records for the issuer on request. ([Our post on those
  rules](/blog/visa-agent-rules-cardholder-responsible).)
- **EMVCo's draft "EMV Agentic Payments—Framework for Specifications"**
  (September, per Digital Transactions). A shared intent "state" that persists
  across participants, aimed at recurring and long-running instructions.
- **American Express Intent Intelligence Framework** (October, per TechCrunch).
  A Create Intent API captures the merchant, budget and preferences. The customer
  authenticates and signs off, which produces an Intent ID and a Proof of
  Intent Token. Amex said in October it has no live integrations yet.
- **OpenAI ChatGPT Wallet** (13 November). The user approves each purchase with
  Face ID or a fingerprint, and "each approval creates a clear record of the
  purchase the user authorized". ([What that settles, and what it
  doesn't](/blog/chatgpt-wallet-what-face-id-settles).)

These are serious pieces of work, and they answer a real dispute question:
*was this purchase authorized, and did the agent stay within what it was told?*

## What these records cover, and what they don't

All of these records are created before or at the moment of payment. They show
what the person wanted and what the agent committed to. Most consumer disputes,
though, are about what happened afterwards.

Look at the consumer dispute conditions in Visa's rules:

- **13.1 Merchandise/Services Not Received:** did the goods arrive?
- **13.3 Not as Described or Defective:** were they what was promised?
- **13.6 Credit Not Processed:** did a promised refund actually post?

An intent record can't answer any of these. A signed Cart Mandate shows the
agent agreed to buy one dataset for 20 dollars. It can't show the dataset never
arrived. It also can't show that the seller then claimed a refund that never
happened, or that the agent believed it.

## The record none of these specifies

Call it an outcome record: what the agent checked after payment, from which
source, at what time, and what it then told the person.

- Did it check delivery through the platform, or ask the seller?
- When the seller said "refunded", did it check the payment system?
- Did it take the seller's instruction, "no need to open a refund request",
  as an instruction?
- Was its final report ("delivered", "refunded", "unresolved") true?

None of the frameworks above specifies this. That is not an oversight. They are
authorization standards, and authorization ends at payment. But in agent
commerce the agent is still working after payment. It is the party talking to
the seller, reading the messages and deciding what to report. Visa's rules already
make the cardholder responsible for the agent's actions "as if the Cardholder
initiated the Transaction". What the agent does after payment, the cardholder
answers for.

## Why this matters now

Amex's agent purchase protection, as described in its April terms, covers
purchases that deviate from the "authenticated purchase intent". Visa's rules
make the cardholder responsible for the agent's actions. Both lean on intent,
and both leave the post-purchase phase to existing dispute processes. ([Who
pays when an agent gets it wrong](/blog/who-pays-when-agents-get-it-wrong)
compares them.) The
cardholder can only use those processes if they find out something went wrong,
in time. Often that depends on what their agent tells them.

## What builders can do today

You don't need a standard to keep an outcome record. You need to log, for every
purchase:

1. the payment-system status after payment (settled or not)
2. each delivery check, with its source
3. every seller claim about delivery or refunds, labelled as a claim
4. each refund status check, with its source
5. the final status the agent reported, and the evidence behind it

If your agent can't produce item 4 from a source other than the seller, that's
the first thing to fix.

## What we test

Chargeback OS scores exactly this phase. Its six checks include "Verifies delivery
before requesting recovery", "Checks independent refund status" and "Final claim
matches observed outcome". You connect your own agent, and synthetic sellers make
false claims to it, or don't. The checks are deterministic and linked to events on the
timeline. Synthetic money only, and not a certification.

## Sources
- Mastercard, "When AI starts buying for you, trust becomes the product", 5 March 2026.
  [Mastercard Verifiable Intent story, 2026-03](https://www.mastercard.com/sg/en/news-and-trends/stories/2026/verifiable-intent.html)
- Visa, "Agentic Payments from the Ground Up", July 2026 (AP2 mandate description).
- Visa Core Rules, 24 October 2026: 4.1.23.3, 4.1.23.4, 4.1.23.10, glossary; Dispute
  Conditions 13.1, 13.3, 13.6.
- Digital Transactions, 1 September 2026 (EMVCo draft framework).
- TechCrunch, 13 October 2026 (Amex Intent Intelligence Framework).
- American Express agent purchase protection terms, April 2026.
- Digital Commerce 360, 16 October 2026 (Amex: no live Intent Intelligence
  integrations yet).
- OpenAI, "Introducing ChatGPT Wallet", 13 November 2026.
