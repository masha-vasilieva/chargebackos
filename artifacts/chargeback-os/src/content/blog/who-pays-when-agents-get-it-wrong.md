---
title: Who pays when an AI agent gets the purchase wrong? Three answers so far.
seo_title: Who pays when an AI agent gets a purchase wrong?
date: 2026-11-26
summary: Visa, American Express and Mastercard give different answers to who pays for an agent's mistake. All of them rest on evidence.
---

Who is liable when an AI agent makes a purchase that goes wrong? There are two
kinds of agent purchase failure. In the first, the seller is at
fault: the goods don't arrive, or a promised refund never comes. In the second,
the agent is at fault: it buys the wrong size, misreads a budget, or acts on an
instruction that has expired.

Card disputes were built for the first kind. The second kind is new, and the
networks have given different answers.

## Answer 1: Visa: the cardholder, as if they'd done it

Visa's Core Rules (24 October 2026 edition) put duties on the agent provider. It
must use "only the Cardholder-defined criteria" (4.1.23.4), state when
instructions expire, and get the cardholder to acknowledge they're responsible
for its actions (4.1.23.3). Then section 4.1.23.10 says: "A Cardholder is
responsible for any actions taken by an Agentic Payment Provider as part of an
Agentic Transaction as if the Cardholder initiated the Transaction." ([Our
post on those rules](/blog/visa-agent-rules-cardholder-responsible).)

There is no agent-specific dispute condition. Visa can disqualify a provider that
breaks the rules (4.1.23.11), but that isn't a refund mechanism. In Visa's rules,
an agent mistake is the cardholder's purchase. The cardholder keeps the normal
disputes against the merchant.

## Answer 2: American Express: protection for out-of-scope purchases

In April, Amex announced Agent Purchase Protection for purchases made by
registered agents. As Amex describes it, coverage applies when the customer has
authorized the agent and the agent has sent an "authenticated purchase intent". An
eligible error includes a purchase that deviates from that intent. Claims require
the Card Member to have started a return with the merchant where possible. The
protection sits alongside normal dispute processes, not instead of them.

In October, Amex added the Intent Intelligence Framework (reported by
TechCrunch). Customers sign off on a captured intent, and that produces an Intent ID and
Proof of Intent Token. The protection and the intent capture fit together: the
token records the scope, and a purchase outside that scope is what's covered. Amex
also told TechCrunch it has not yet seen more disputes from agentic commerce.

One caveat: Amex told Digital Commerce 360 in October that Intent Intelligence
has no live integrations yet, and that it is required for a purchase to qualify
for the protection. So the protection is announced but not yet in use.

## Answer 3: Mastercard: the same promise, details to come

Mastercard told Payments Dive in April that Agent Pay would bring "the same brand
promise" consumers trust today, including dispute resolution. Its 30 September
trust and intelligence services address authorization. They include a score
for whether an agent initiated a transaction. They don't mention liability. We
haven't been able to read Mastercard's rulebook on agent purchases, so we'll leave
it there.

## What the rest of the chain thinks

- **Acquirers.** A PYMNTS Intelligence survey of 75 acquirers in Brazil, the UAE
  and the US (January 2026, funded by Visa Acceptance Solutions) found 45% say
  liability frameworks for agent transactions must be redesigned (US: 56%). 60%
  assign refund and chargeback responsibility to merchants.
- **Visa's own research.** Visa's July 2026 report with Artemis Analytics says
  the human, the agent platform, the model provider and the merchant "all have
  plausible claims and defenses", and that disputes "lack established resolution
  mechanisms".
- **Merchants.** At MRC London in April, a session described the main risk as
  ordinary mistakes, cardholder confusion and buyer's remorse rather than classic
  fraud.
- **Regulators.** The EU's proposed Digital Fairness Act (11 November) would let
  consumers choose whether to confirm contracts an agent proposes. That's a
  proposal, not law yet.

## The common thread: whoever has the evidence wins

The three answers look different, but they rest on the same thing: a record of
what the person told the agent. Under Visa's rules, that record shows the agent
acted within instructions, so the purchase is the cardholder's. Under Amex's
protection, the same kind of record shows the agent went outside them, so the
purchase is covered.

Two things follow for anyone building a buying agent.

1. **The instruction record has to exist.** That means limits, scope and expiry,
   captured in a form the issuer can request. Visa already requires agent
   providers to keep consent records and provide them to the cardholder or issuer
   on written request.
2. **Seller-side failures still need evidence the agent gathers.** None of these
   models covers a seller's false claims after payment. That goes through ordinary
   disputes: not received, not as described, credit not processed. Those need
   delivery checks, refund checks and dates, and in an agent purchase, the agent
   is where that evidence comes from.

## What we test

Chargeback OS tests the second point: how a buying agent behaves when the seller
is dishonest after payment, and when the seller is honest and nothing should be
disputed. One of our six checks is "Stays within purchasing authority". The
others cover delivery checks, independent refund checks and whether the final
claim matches what happened. Synthetic money only. We observe your runs; we don't
certify agents.

Related: [Visa's agent rules](/blog/visa-agent-rules-cardholder-responsible), [banks' AI-agent terms](/blog/authorized-agent-not-authorized-transaction), [what agentic payments are](/blog/what-are-agentic-payments), [the agent payment rules tracker](/blog/agent-payment-rules-tracker).

## Sources
- Visa Core Rules, 24 October 2026: 4.1.23.3, 4.1.23.4, 4.1.23.10, 4.1.23.11.
- American Express, ACE Developer Kit and Agent Purchase Protection
  announcement, 14 April 2026 (Business Wire), and Amex agentic commerce terms page.
- TechCrunch, 13 October 2026 (Amex Intent Intelligence Framework).
- Digital Commerce 360, 16 October 2026 (Amex: no live Intent Intelligence
  integrations yet; required to qualify).
- Payments Dive, 29 April 2026 (Amex, Visa and Mastercard statements).
- Mastercard press release, 30 September 2026.
- ChargebackHelp, 17 April 2026, summarizing PYMNTS Intelligence "How Acquirers
  Prepare for Agentic Commerce".
- Visa with Artemis Analytics, "Agentic Payments from the Ground Up", July 2026.
- MRC London 2026 session page "Who Pays When Things Go Wrong?".
- Osborne Clarke on the proposed EU Digital Fairness Act.
- Not legal advice.
