---
title: ChatGPT Wallet approves every purchase with Face ID. Here's what that settles, and what it doesn't.
seo_title: ChatGPT Wallet and Face ID: what it settles
date: 2026-11-25
summary: ChatGPT Wallet's per-purchase Face ID settles authorization. Delivery, item quality and refunds are still open.
---

On 13 November 2026, OpenAI launched ChatGPT Wallet with American Express,
Mastercard and Visa. It starts with ChatGPT Pro users in the US, aged 18 and
over, with eligible US cards. Purchases are made through "dots", OpenAI's
agents.

The design is conservative, which is a good thing. Before each purchase, the user
reviews the items, total and card, and approves with Face ID or a fingerprint.
The network then issues a payment token, so neither the agent nor the business
sees the real card number. OpenAI says "each approval creates a clear record of
the purchase the user authorized the agent to make." Businesses keep pricing,
fulfilment, returns and customer service. Users keep "existing rewards and
protections for eligible disputes with businesses, for example when an item is
defective."

## What this settles

*Authorization.* A biometric approval of a specific basket, plus a
network-issued token, is strong evidence that the cardholder authorized that
purchase. Visa's rules already make the cardholder responsible for an agent
provider's actions "as if the Cardholder initiated the Transaction" (Core Rules
4.1.23.10; [our post on those rules](/blog/visa-agent-rules-cardholder-responsible)). Since 24 October, Visa's Compelling Evidence rules also accept an
agent provider's login ID as a matching data element in fraud disputes
([our post on that change](/blog/compelling-evidence-agent-login-id)). A
ChatGPT Wallet purchase disputed as "not me" would face both.

*Scope.* The user approved the exact items. That rules out most "my agent bought
the wrong thing" claims, at least for now.

## What it doesn't settle

Everything after approval. A Face ID approval of a basket can't tell anyone:

- whether the order shipped or the file was delivered
- whether the item matched its description
- whether a refund the merchant promised was actually issued
- whether the seller, during or after the purchase, sent messages meant to
  mislead the agent

OpenAI's own wording points to this: protections stay in place "for eligible
disputes with businesses". Those are the consumer dispute conditions: not
received, not as described, credit not processed. They depend on facts the
approval record can't contain.

## Who notices first?

In a normal online purchase, the buyer is the one waiting for the parcel. In an
agent purchase, the agent may be the one tracking delivery, reading the seller's
emails and handling the "where is my order?" conversation. Whether the user hears
about a problem depends on what the agent does with what it sees.

If the agent hears "your refund has been processed" from the seller and passes
that on as fact, the user stops watching. The card dispute deadlines keep
running. For Visa's "not received" condition, that is generally 120 days.

## The next step changes the balance

OpenAI says that "over time" users will be able to pre-approve purchases within
spending limits, categories or time periods. At that point the per-purchase Face
ID goes away for those purchases. The evidence of authorization becomes the
standing instruction: limits, categories, expiry. Visa's rules already require
agent providers to state when such an instruction expires (4.1.23.3).

Regulation is heading the same way. The EU's proposed Digital Fairness Act,
published on 11 November, would require traders supplying AI agents that conclude
contracts to let consumers choose whether to view and confirm the agent's
proposed contracts first. It's a proposal, not law. But it treats "how much does
the person confirm?" as a setting the consumer controls.

The more purchases happen without a human looking at each one, the more the
agent's own behaviour after payment matters. There may be no one else watching.

## What this means if you build agents that buy

- **Per-purchase approval is a good default.** It removes most authorization
  disputes.
- **Plan for when approval moves upstream.** When users pre-approve within
  limits, your agent's post-purchase checks become their only early warning.
- **Separate seller claims from evidence.** "Shipped", "delivered" and
  "refunded" from the seller are claims. Verify them against the platform,
  carrier or payment system before reporting them as fact.
- **Report unresolved states.** "Refund requested, not received yet" gives the
  user a chance to act in time.

## What we test

Chargeback OS tests the after-payment phase with synthetic sellers. Some deliver
and refund honestly. Others don't deliver, claim refunds that never happened, or
push for payment outside checkout. You connect your own agent; the money is
synthetic. We record whether the agent checked, and whether what it told you
matched what happened. You can see
[a scripted example run](/example).

Related: [agent approval records after payment](/blog/agent-approval-records-after-payment), [what agentic payments are](/blog/what-are-agentic-payments).

## Sources
- OpenAI, "Introducing ChatGPT Wallet", 13 November 2026.
  [OpenAI announcement, 2026-11](https://openai.com/index/introducing-chatgpt-wallet/)
- Visa Core Rules, 24 October 2026: 4.1.23.3, 4.1.23.10, Dispute Condition 10.4
  (ID 0030254), 13.1.
- Osborne Clarke on the proposed EU Digital Fairness Act (11 November 2026).
