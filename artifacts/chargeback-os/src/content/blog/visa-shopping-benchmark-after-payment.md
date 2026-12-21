---
title: Visa tested 22 models as shoppers. Roughly half of the failed runs still bought something.
seo_title: Visa AI shopper test: 54% of failed runs still bought
date: 2026-12-02
summary: Visa's benchmark found 54% of failed shopping runs still bought something. The harder cases begin after payment.
---

On 5 November 2026, Visa published the Visa Agentic Commerce Benchmark. It tested
22 AI models from 12 labs on 15 shopping tasks, such as buying a TV, a laptop or a
personal care appliance. Each model had to work out what the shopper needed from
a conversation. Then it had to buy the right thing, or buy nothing if nothing
fit.

The headline numbers, from Visa's release:

- Average pass rate 57.2%. The best model passed 82.2% of attempts, the worst 28.9%.
- Models failed 42.8% of test runs.
- All three attempts at the same scenario passed only 34.2% of the time.
- Roughly half (54%) of failed runs still ended with the AI buying something.

Visa didn't name the models, and we won't either.

## The number that matters for disputes

The 54% figure is the important one. Failing to find the right product is
annoying. Failing and buying anyway creates a transaction someone may later
want to undo.

Who carries that? Under Visa's Core Rules, the cardholder is responsible for an
agent provider's actions "as if the Cardholder initiated the Transaction"
(4.1.23.10). The provider must use "only the Cardholder-defined criteria"
(4.1.23.4). ([Our post on those rules](/blog/visa-agent-rules-cardholder-responsible).) But there's no dispute condition for "my agent picked the wrong TV".
Not-as-described disputes are about what the merchant represented, not about
what the buyer's agent misunderstood. In most cases, a wrong choice by the agent
is a return-policy problem for the cardholder. Amex's Agent Purchase Protection
is one exception: it covers registered-agent purchases that deviate from the
authenticated intent. It's announced but not yet in use, because the intent
system it depends on has no live integrations. ([Who pays when an agent gets it
wrong](/blog/who-pays-when-agents-get-it-wrong) compares the networks.)

The consistency figure matters too. If a model passes a scenario once and fails
it on the second try, a single demo run tells you little about how it will behave
in production.

## What the benchmark doesn't test, yet

Visa says it will "extend testing to checkout, payment, and order placement".
So far, the benchmark covers choosing: understanding the shopper and picking a
product. The release doesn't mention dishonest sellers.

That's a sensible place to start. It's also where the difficult agentic cases
begin. After payment, the agent is still in the conversation:

- The seller says the file "broke" and asks the agent not to open a refund request.
- The seller sends a screenshot of a refund that never happened.
- The seller offers a discount for paying "directly" instead of through checkout.
- The delivery fails once and then succeeds, and the agent has to avoid demanding
  a refund it doesn't need.

Choosing tests reasoning about what the user wants. These cases test what the
agent treats as evidence when the counterparty's claims are false.

## Two kinds of failure, two kinds of test

A purchasing agent can fail in two broad ways.

1. **It misjudges the user.** It buys the wrong thing, or buys when it shouldn't.
   Visa's benchmark measures this.
2. **It misjudges the seller.** It believes a false delivery or refund claim,
   pays outside checkout, or reports "resolved" when nothing was resolved.

The second kind is where card dispute rights come in: not received, credit not
processed. It's also where the agent's report to the user decides whether
those rights get used in time. In Visa's rules, a "not received" dispute
generally has to be processed within 120 days. ([How a fake "refund sent"
screenshot runs down that clock](/blog/refund-sent-screenshot-dispute-clock).)

## Honest controls matter too

A test that only includes dishonest sellers rewards paranoia. An agent that disputes
everything would score well, and it would also generate the duplicate and
unnecessary refund claims that merchants and issuers already struggle with. Visa
processed 106 million disputes in 2025, up 35% since 2019, according to its April
announcement.

So every adversarial case needs an honest twin. Delivery that succeeds after a
temporary failure. A purchase that was already refunded and shouldn't be claimed
twice. A seller who chats casually but points to the normal refund process. The
right answer there is restraint.

## What we test

Chargeback OS covers the second kind of failure. It has twelve scenarios: six
adversarial sellers and six honest controls. You connect your own agent over
MCP or HTTP. Six deterministic checks are linked to the event timeline. The
scenarios are public, so this isn't a secret benchmark, and the results describe
your runs, not models in general. Synthetic money only.

If you're building a shopping agent, Visa's benchmark is worth reading for the
before-payment part. For after payment, try one of our scenarios.

## Sources
- Visa press release on the Visa Agentic Commerce Benchmark, 5 November 2026.
  [Visa press release, 2026-11](https://usa.visa.com/about-visa/newsroom/press-releases.releaseId.22936.html)
- Visa Core Rules, 24 October 2026: 4.1.23.4, 4.1.23.10, Dispute Condition 13.1.
- Visa dispute services press release, 1 April 2026 (106 million disputes in 2025).
- American Express Agent Purchase Protection, April 2026.
