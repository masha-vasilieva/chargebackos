---
title: Agent approvals got stronger this week. What happens after them still isn't recorded.
seo_title: Agent approvals don't record what happens after
date: 2026-12-04
summary: ChatGPT Wallet reached Plus, and Korea plans approval records kept outside the agent. Both cover the moment of payment, not what came after.
---

In the first week of December, two announcements made the record of what a person
approved more common and more independent. Neither one records what happens
after the approval.

## 1. ChatGPT Wallet reaches Plus subscribers

On 2 December, American Express said ChatGPT Wallet is rolling out to eligible
ChatGPT Plus subscribers in the US who have access to dots, in addition to Pro
subscribers. OpenAI's release notes for the same day say the same thing. Wallet
launched for Pro on 13 November ([what we wrote then](/blog/chatgpt-wallet-what-face-id-settles)).

The design hasn't changed. According to Amex, Card Members "review the final cart
details and approve every purchase" before the agent checks out. Payment uses
tokenized credentials, and Amex runs "validation and risk checks". Card Members
keep the rewards, benefits and protections of their card, "subject to applicable
terms". Amex calls Wallet its first Agentic Commerce Experiences (ACE)
integration.

What's new is scale. Plus is a much larger group than Pro, so many more people
can now let an agent check out for them.

One line in OpenAI's own launch notes is worth keeping in mind: approval alone
doesn't confirm an order. An approved cart is a payment the person agreed to.
Whether the order went through, shipped and arrived is a separate question.

## 2. Korea plans approval records kept outside the agent

Also on 2 December, Edaily reported that the Korea Financial Telecommunications &
Clearings Institute (KFTC) signed a memorandum of understanding for joint pilots
of AI agent payments. The partners are eight banks, six card companies, Naver and
kakaopay. (We read Edaily's English edition, which is machine-translated; the
Korean original prevails.)

According to the report, the pilots will work toward a shared protocol, the
"K-Agent Payment Protocol" (a tentative name). Agent channels are registered in
advance. Approval records and payment results are stored in a separate system,
not the agent operator's, so they can be cross-checked. Common standards will
follow from the pilot results.

The report also lists the open questions: how to verify the amount and purchase
conditions the user authorized, whether to ask for approval again on each
transaction, and who is liable when a transaction deviates from the agreed
conditions.

An approval record that the agent operator doesn't control is a real step. It
means the operator can't quietly edit what the user agreed to, and a dispute
doesn't depend on one party's logs.

## What both records cover, and what neither does

Both records are about the moment of payment. They show what the person agreed
to and that the agent stayed inside it.

Most consumer disputes are about what came later:

- Did the goods arrive?
- Were they as described?
- Did a promised refund actually post?

Neither a Face ID approval nor an independently stored approval log answers
those. The agent is still working after payment: it reads the seller's messages,
checks or doesn't check delivery, and tells the person what happened. If the
seller says "refund sent" and the agent repeats it, the person may never open a
dispute. In an earlier post we argued that agents need an [outcome record next to the
intent record](/blog/proof-of-intent-not-outcome). This week's news makes the
intent side stronger and leaves the outcome side where it was.

## What we test

Chargeback OS tests that later phase. You connect your own agent, and synthetic
sellers either make false claims after payment or behave honestly. Six checks, linked to the
event timeline, cover whether it stayed within its authority, checked delivery,
checked refund status independently and reported what really happened.
Synthetic money only. We observe your runs; we don't certify agents.

Related: [what Face ID settles in ChatGPT Wallet](/blog/chatgpt-wallet-what-face-id-settles), [what agentic payments are](/blog/what-are-agentic-payments).

## Sources
- American Express, "ChatGPT Wallet Rolling Out to More American Express Card
  Members", 2 December 2026.
  [American Express newsroom, 2026-12](https://www.americanexpress.com/en-us/newsroom/technology-innovation/chatgpt-wallet-expands-to-more-amex-card-members/)
- OpenAI, ChatGPT release notes, 13 November and 2 December 2026.
  [OpenAI ChatGPT release notes](https://help.openai.com/en/articles/6825453-chatgpt-release-notes)
- Edaily (English edition, machine-translated), 2 December 2026.
  [Edaily English article, 2026-12](https://en.edaily.co.kr/news/eda202612025697/)
