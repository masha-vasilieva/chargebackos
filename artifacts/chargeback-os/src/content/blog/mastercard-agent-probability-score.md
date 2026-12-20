---
title: Mastercard can now estimate whether an agent made a purchase. That's a different question from whether the purchase went right.
seo_title: Mastercard agentic payments: a score for agent buys
date: 2026-12-11
summary: Mastercard's new Agent Pay score estimates whether an agent made a purchase. Disputes start with what happens after.
---

On 30 September 2026, Mastercard expanded Agent Pay, its agentic payments
program, with "trust and intelligence services". The first is a probability
score. It tells an issuer how likely it is that an AI agent initiated a given
transaction. The score is rolling out for testing in the US. Over time, Mastercard
says it will add signals on behaviour, merchant risk, transaction patterns,
credential risk and "consumer propensity".

Mastercard calls these services the intelligence layer of its "Agent Pay Trust
Framework". The framework has five parts: identity, intent, controls, execution
and intelligence. Cloudflare and Skyfire are named partners. Cloudflare brings
web signals, and Skyfire brings "Know Your Agent" identity.

## What problem this solves

Agent purchases look odd to traditional risk systems. Mastercard's own example
is an assistant that books a flight, hotel and car with one approval: several
merchants within minutes. That can look like card testing or account takeover.
OpenAI made the same point when it launched
[ChatGPT Wallet](/blog/chatgpt-wallet-what-face-id-settles) on 13 November:
"risk systems may still flag legitimate purchases made by agents, leading to
declines or cancellations."

So the score is aimed at authorization. It helps an issuer say yes to a
legitimate agent purchase instead of declining it. That is a real problem, and a
network is well placed to address it.

## What the score doesn't answer

The release poses three questions the signals should answer:
- Is the activity consistent with expected behaviour?
- Does the agent, merchant, credential or transaction show anything unusual?
- Should the transaction be approved, or are more checks needed?

All three are questions you ask before the money moves. The release doesn't
mention disputes, chargebacks or liability. An independent explainer by
PaymentBrief notes that no liability rule, threshold or general-availability
date has been published either.

That's reasonable for an authorization product. Mastercard's dispute story sits
elsewhere in its stack. Verifiable Intent, announced in March, keeps a record of
what the user authorized, so that "if a dispute occurs, all parties can rely on a
clear audit trail". That record shows what was approved. It doesn't show what
happened next ([more on that gap](/blog/proof-of-intent-not-outcome)). Disputes
start after authorization: the goods don't arrive, the refund doesn't post, the
item isn't what was described.

## "Agent-initiated" can cut both ways

Once issuers can see that an agent probably made a purchase, how will that
signal be used when the cardholder calls later? Does it make "I didn't authorize
this" more credible, or less? Mastercard hasn't said, and it may be up to
issuers.

Visa has been explicit on its side. Its Core Rules make the cardholder
responsible for an agent provider's actions "as if the Cardholder initiated the
Transaction" (section 4.1.23.10;
[our post on those rules](/blog/visa-agent-rules-cardholder-responsible)). Earlier this year, Mastercard told Payments Dive
that Agent Pay would carry "the same brand promise" consumers trust today,
including dispute resolution. We haven't been able to check the Mastercard
rulebook itself on agent purchases, so we won't speculate on rule details.

## What the score can't see

Network data shows authorizations, clearing, refunds and chargebacks. It can't
see the conversation between the agent and the seller. That conversation is
where the seller says "I already refunded you", or "pay me directly and I'll ship
faster", or "no need to open a refund request". Whether the agent believed it
isn't visible to the network until a dispute shows up, possibly months later.

That's not a criticism of Mastercard. The network isn't positioned to see it.
The agent platform is, and so is whoever tests the agent.

## What this means if you build buying agents

- **Expect fewer false declines over time.** But don't build on the score yet.
  It's in US testing with no published thresholds.
- **Assume your agent's purchases will be identifiable as agent purchases.**
  Mastercard is scoring for it, Visa requires agent providers to register, and
  OpenAI asks merchants to recognize signed agent requests (Web Bot Auth). Being
  identified as an agent works best if the agent behaves well after payment.
- **Own the after-payment part.** No network signal will tell you whether your
  agent checked delivery before claiming success, or believed a seller's refund
  claim. You need to test that yourself.

## What we test

Chargeback OS is a sandbox for that after-payment behaviour. Your agent buys from
synthetic sellers. Some are honest. Others don't deliver, fake a refund, or push
for payment outside checkout. We record which checks the agent ran and whether its
final claim matched what happened. Synthetic money only. It's not a benchmark or
a certification, just your agent's actions on a timeline.

Related: [the agent payment rules tracker](/blog/agent-payment-rules-tracker).

## Sources
- Mastercard press release, 30 September 2026: "Mastercard advances agentic
  commerce with new trust and intelligence services".
  [Mastercard press release, 2026-09](https://www.mastercard.com/global/en/news-and-trends/press/2026/september/new-trust-and-intelligence-services.html)
- PaymentBrief, "Mastercard Agent Pay Trust Services Explained" (what was not published).
- OpenAI, "Introducing ChatGPT Wallet", 13 November 2026.
- Mastercard, "Verifiable Intent", 5 March 2026.
  [Mastercard Verifiable Intent story, 2026-03](https://www.mastercard.com/sg/en/news-and-trends/stories/2026/verifiable-intent.html)
- Payments Dive, "Amex pushes for agentic standards", 29 April 2026 (Mastercard
  statement on Agent Pay protections).
  [Payments Dive article](https://www.paymentsdive.com/news/amex-pushes-for-agentic-standards/818782/)
- Visa Core Rules, 24 October 2026, section 4.1.23.10.
