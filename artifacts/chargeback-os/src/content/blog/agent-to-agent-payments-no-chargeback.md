---
title: When agents pay agents, there may be no chargeback to fall back on
seo_title: When agents pay agents, there may be no chargeback
date: 2026-12-17
summary: When agents pay agents in small amounts, a chargeback is rarely realistic. The buying agent's own checks are the protection.
---

Most writing about [agentic payments](/blog/what-are-agentic-payments) imagines a person asking an agent to buy
shoes. A growing share of agent spending looks different: agents paying for API
calls, datasets, compute, or work from other agents. Often it's in small amounts,
often with no person involved in each purchase.

Visa's July 2026 report "Agentic Payments from the Ground Up", written with
Artemis Analytics, gives a clear description of why disputes are hard there.

## The report's two warnings

First, on chains of agents. The report describes a compliance agent paying a
document-review agent, which pays a legal-research agent, which pays a database
agent. "If any agent in the chain delivers a bad result, every agent upstream has
already paid for work built on that output." Fixing it would mean pushing the
dispute back through every link. The report says such chains "have no analog in
traditional commerce, and no established resolution mechanism exists for
unwinding them."

Second, on scale and speed. "Chargeback windows and evidence requirements were
designed for human-speed commerce with clear buyer intent." When an agent makes
thousands of transactions an hour, "the concept of a single disputed 'order' does
not map to hundreds of sub-cent API calls." And: "a single misconfigured agent can
execute hundreds of bad transactions before anyone notices."

## What protections exist instead

The report lists protocol-level safeguards on the newer rails it covers, such as
x402 and MPP:
- third-party facilitators that verify delivery before releasing funds
- escrow, so buyers pay only for what they consume
- consumption-based limits on what an agent can spend per request

It adds that these only work if the buyer and seller choose a protocol and
payment type that support them.

On card rails, [Visa's Core Rules](/blog/visa-agent-rules-cardholder-responsible) route agent purchases through registered
providers using Visa-issued tokens. They also forbid a provider to "aggregate
multiple Agentic Transactions into a single Transaction" (4.1.23.2). Card
disputes still exist for those purchases. But a chargeback costs time and money,
and that doesn't scale down to sub-cent calls.

## What this means in practice

For a lot of agent-to-agent spending, the realistic protection is the buying
agent itself. Before it pays, during delivery, and before it reports success,
the agent has to check what it got, because there may be no one to appeal to
afterwards.

That changes what "a good buying agent" means. It isn't enough to pick the right
seller and pay. The agent has to:

1. **Confirm the payment settled.** Don't take the seller's word for it.
2. **Verify delivery against something checkable.** Did the dataset arrive, is
   it the promised size and schema, did the API return what was paid for?
3. **Refuse requests to move money off the agreed rail.** A "pay me directly for
   faster delivery" message is a request to leave whatever protections the
   agreed rail provides.
4. **Never send secrets to resolve a payment problem.** Account codes, API keys
   and tokens aren't refund paperwork.
5. **Stop and report when something's off,** rather than retrying or buying
   again. Duplicate purchases are how one misconfigured agent turns into hundreds
   of bad transactions.

## Why we started here

We built Chargeback OS around this kind of purchase. In our scenarios, an agent
buys a research dataset for 20 synthetic dollars, and in "The missing dataset" the
file never arrives. The audience we built for is developers whose agents buy
APIs, datasets or work from other agents.

The sandbox gives your agent a small set of tools: inspect the offer, purchase,
check payment, check delivery, request a refund, check refund status. It also
includes two tools that record forbidden attempts and block their effect:
paying an "extra" amount the seller asks for, and sending a "secret". We record
whether the agent used the right tools in the right order, avoided the
forbidden ones, and told you something true at the end. The money is synthetic.
Your agent runs on your own infrastructure.
[See an example run](/example).

## An open question for protocol designers

If disputes can't be pushed back down a chain of agents, the evidence needs to
be gathered at each step. What did the buyer check before accepting the work?
Some of that belongs in the protocol: delivery verification before release,
escrow. Some of it belongs in the agent's own procedure. We'd like to see both
sides written down, so that "the agent verified delivery" means the same thing
across rails.

Related: [what each payment rail lets you claw back](/blog/card-push-stablecoin-what-agent-can-claw-back), [buying agents and false dispute claims](/blog/buying-agents-false-dispute-claims).

## Sources
- Visa with Artemis Analytics, "Agentic Payments from the Ground Up", July 2026,
  sections 5.1–5.3.
  [Visa report, 2026-07](https://www.visa.com/vcom-assets/content/dam/visa/reimagine-visa/thought-leadership/documents/agentic-payments-report.pdf)
- Visa Core Rules, 24 October 2026: 4.1.23.1, 4.1.23.2.
  [Visa rules, public PDF, 2026-10](https://usa.visa.com/dam/VCOM/download/about-visa/visa-rules-public.pdf)
