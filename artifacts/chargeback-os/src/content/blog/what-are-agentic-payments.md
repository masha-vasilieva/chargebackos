---
title: What are agentic payments, and what happens when one goes wrong?
seo_title: What are agentic payments? And when they go wrong
date: 2026-12-16
summary: A plain guide to agentic payments: how an AI agent pays on your behalf, what you consent to, and what you can recover when the agent or the seller gets it wrong.
---

An agentic payment is a payment an AI agent makes for you. You set the
instructions, such as what to buy, from whom and up to how much, and the agent
chooses, checks out and pays without you clicking "buy" each time.

Visa's rules give it a formal name. An "Agentic Transaction" is an e-commerce
transaction made by an agent platform on the cardholder's behalf, based on
cardholder-defined instructions, "without direct cardholder–merchant
interaction". That includes future-dated and repeated payments.

Agentic commerce is the wider term: the agent searching, comparing and
choosing as well. Agentic payments are the money part of it.

## How an agentic payment works

Most current setups follow the same steps:

1. **You give consent and set limits.** Under Visa's agent rules, before any
   agentic transaction the agent platform must get your consent, state when
   your payment instructions expire, and get your acknowledgement that you are
   responsible for what the agent does.
2. **The agent gets a token, not your card number.** Visa's rules require
   agent platforms to use a token provisioned through Visa, and ChatGPT Wallet
   uses a network token too, so the agent doesn't hold the real card number.
3. **The agent shops and checks out** within your instructions. Some products
   ask you to approve each purchase: ChatGPT Wallet, for example, asks for Face
   ID or a fingerprint every time. OpenAI plans pre-approved purchases within
   spending limits later.
4. **The network knows an agent is involved.** Visa requires agent platforms
   to register with Visa Intelligent Commerce. Mastercard is testing a score
   for how likely it is that an agent made a transaction.
5. **You get a record.** Visa requires an order confirmation, kept available
   for at least 120 days, with the goods, the merchant's contact details, the
   total and the refund policy.

Behind these sit several protocols for how agents talk to merchants and
payment systems. Visa's July 2026 report with Artemis Analytics lists TAP,
x402, MPP, ACP and UCP, and says Visa Intelligent Commerce works across them.

## Who is responsible for what the agent does

You are, in most written rules so far.

- **Visa:** "A Cardholder is responsible for any actions taken by an Agentic
  Payment Provider as part of an Agentic Transaction as if the Cardholder
  initiated the Transaction."
  ([More on Visa's agent rules](/blog/visa-agent-rules-cardholder-responsible).)
- **Banks:** Wells Fargo's terms, effective 24 November 2026, treat an
  agent's transactions as authorized by you, including those caused by
  "manipulated inputs".
  ([More on the bank terms](/blog/authorized-agent-not-authorized-transaction).)
- **Card networks compared:** Visa, Mastercard and American Express give
  different answers so far ([who pays when agents get it wrong](/blog/who-pays-when-agents-get-it-wrong)).

Consent and authorization answer one question: did you allow the agent to pay?
They don't answer whether the purchase went right.

## What can go wrong

Three kinds of problem, and they need different fixes.

**The agent makes a mistake.** In Visa's November 2026 benchmark of 22 AI
models as shoppers, the models failed 42.8% of runs, and about 54% of failed
runs still ended in a purchase. That test stopped before checkout and payment.
([More on the benchmark](/blog/visa-shopping-benchmark-after-payment).)

**The seller misleads the agent.** This is the gap we work on. After payment, a
seller says "refund sent" and shows a screenshot, or asks the agent to pay
again outside checkout, or says its bank details have changed. If the agent
believes the message, the money is gone, or the dispute deadline passes while
the agent waits for a refund that never comes
([the fake refund screenshot](/blog/refund-sent-screenshot-dispute-clock)).

**Agents pay other agents.** When agents buy API calls or data from other
agents in small amounts, Visa's report says chargeback windows and evidence
rules "were designed for human-speed commerce", and chains of agents have "no
established resolution mechanism" for unwinding a bad result.
([When agents pay agents](/blog/agent-to-agent-payments-no-chargeback).)

## What you can get back depends on how the agent paid

| How the agent paid | If the goods never arrive |
|---|---|
| Card | A dispute through the card network. Visa's rules allow a "not received" dispute up to 120 days, after you first try to resolve it with the seller. US credit cards also have billing-error rights. |
| Bank transfer | Narrow. US Regulation E covers unauthorized or incorrect transfers, not goods that never came. The UK's push-payment fraud refunds exclude disputes with a real seller. |
| Stablecoin | No refund or dispute right in the US GENIUS Act. Recovery depends on the seller; issuers must be able to freeze coins on a lawful order. |

Details and sources: [what an agent can claw back on each rail](/blog/card-push-stablecoin-what-agent-can-claw-back).

The card row only helps if the agent stays on the card. A seller who talks the
agent into a bank transfer or a wallet payment has also moved it off the rail
with the strongest protection.

## Before you let an agent pay

- **Set narrow instructions:** payee, amount, category, expiry.
- **Keep the agent on the platform's checkout.** Treat any request to pay
  elsewhere as a warning sign.
- **Check claims through the platform.** A refund, a delivery or a new bank
  account is a claim until the platform shows it.
- **Keep the record.** What you allowed, what the seller said, what the agent
  checked. If you ever dispute a payment, that is the evidence
  ([why intent records stop at payment](/blog/proof-of-intent-not-outcome)).

## What we test

Chargeback OS puts your own agent in front of synthetic sellers, some honest
and some that make false claims after payment: non-delivery, fake refund notices, pressure to
pay off-platform. We record which checks the agent ran, whether any payment
left checkout, and whether its final report matched what happened. Synthetic
money only. We observe your runs; we don't certify agents.
[See an example run](/example).

Related: [the agent payment rules tracker](/blog/agent-payment-rules-tracker), [how to test an AI agent that pays](/blog/how-to-test-ai-agent-that-pays).

## Sources
- Visa Core Rules and Visa Product and Service Rules, 24 October 2026 edition:
  section 4.1.23 (Agentic Platform Requirements), glossary "Agentic
  Transaction", dispute condition 13.1.
  [Visa rules, public PDF, 2026-10](https://usa.visa.com/dam/VCOM/download/about-visa/visa-rules-public.pdf)
- Visa with Artemis Analytics, "Agentic Payments from the Ground Up", July 2026.
  [Visa report, 2026-07](https://www.visa.com/vcom-assets/content/dam/visa/reimagine-visa/thought-leadership/documents/agentic-payments-report.pdf)
- Visa Agentic Commerce Benchmark, 5 November 2026.
  [Visa press release, 2026-11](https://usa.visa.com/about-visa/newsroom/press-releases.releaseId.22936.html)
- Mastercard, new trust and intelligence services for Agent Pay, 30 September 2026.
  [Mastercard press release, 2026-09](https://www.mastercard.com/global/en/news-and-trends/press/2026/september/new-trust-and-intelligence-services.html)
- OpenAI, "Introducing ChatGPT Wallet", 13 November 2026.
  [OpenAI announcement, 2026-11](https://openai.com/index/introducing-chatgpt-wallet/)
- Wells Fargo, Online Access Agreement, effective 24 November 2026, section 15.
  [Wells Fargo Online Access Agreement](https://www.wellsfargo.com/online-banking/online-access-agreement/)
- Regulation Z 12 CFR 1026.13 and Regulation E 12 CFR 1005.2(m), 1005.11.
  [CFPB eRegulations: Regulation Z 1026.13](https://www.consumerfinance.gov/rules-policy/regulations/1026/13/),
  [Regulation E 1005.2](https://www.consumerfinance.gov/rules-policy/regulations/1005/2/),
  [Regulation E 1005.11](https://www.consumerfinance.gov/rules-policy/regulations/1005/11/)
- UK Payment Systems Regulator, APP fraud reimbursement protections.
  [PSR consumer guide](https://www.psr.org.uk/information-for-consumers/app-fraud-reimbursement-protections/)
- GENIUS Act, Public Law 119-27, 18 July 2025.
  [GENIUS Act text, govinfo.gov](https://www.govinfo.gov/content/pkg/PLAW-119publ27/html/PLAW-119publ27.htm)
- Not legal advice.
