---
title: Agent payment rules tracker: what Visa, Mastercard, banks and regulators have published on AI agents paying
seo_title: Agent payment rules tracker: Visa, Mastercard, CFPB
date: 2026-12-17
summary: Every published rule we know of on AI agents making payments, from card networks, banks and regulators, with its status, a primary source, and what it means for disputes and refunds. Updated weekly.
---

**Last updated: 17 December 2026.** We update this page every week.

This page lists what card networks, banks and regulators have actually
published about AI agents making payments. For each rule it gives the status,
a link to the primary source, and what it means when an agent buys something
and it goes wrong: a dispute, a refund, a lost payment.

Rules: we only list what we've read in the original, and we only say what the
source says. Trade-press reports that we couldn't check against the original
are left out (see "Not listed yet" below). Not legal advice.

## Card networks

| Rule | Status | What it means for agent disputes and refunds | Source |
|---|---|---|---|
| **Visa: Agentic Platform Requirements** (Core Rules 4.1.23). Agent platforms must register, use Visa tokens, get the cardholder's consent and an acknowledgement that they're responsible for the agent, and keep an order confirmation for at least 120 days. | In force (Oct 2026 edition) | "A Cardholder is responsible for any actions taken by an Agentic Payment Provider ... as if the Cardholder initiated the Transaction." The order confirmation is the record you'd use in a dispute. | [Visa rules, public PDF, 2026-10](https://usa.visa.com/dam/VCOM/download/about-visa/visa-rules-public.pdf) |
| **Visa: PCI DSS applies to agent payment enablers** (4.1.23.1). | In force (Oct 2026 edition) | Card-data security rules cover companies that enable agent payments. | [Visa rules, public PDF, 2026-10](https://usa.visa.com/dam/VCOM/download/about-visa/visa-rules-public.pdf) |
| **Visa: agent login IDs as fraud-dispute evidence** (Dispute Condition 10.4, Compelling Evidence). | In force since 24 Oct 2026 | A merchant can answer an "I didn't make this purchase" claim with matching agent-platform login IDs from earlier undisputed purchases. | [Visa rules, public PDF, 2026-10](https://usa.visa.com/dam/VCOM/download/about-visa/visa-rules-public.pdf) |
| **Visa: merchants can't make you waive dispute rights**, "including an Agentic Transaction" (ID 0008771). | In force (Oct 2026 edition) | Agent purchases keep normal card dispute rights. There's no agent-specific dispute reason; "not received" (13.1) and "credit not processed" (13.6) apply as usual. | [Visa rules, public PDF, 2026-10](https://usa.visa.com/dam/VCOM/download/about-visa/visa-rules-public.pdf) |
| **Mastercard: agent probability score** (Agent Pay trust and intelligence services). Scores how likely it is that an AI agent made a transaction. | Testing in the US (announced 30 Sep 2026) | Says whether an agent was involved, not whether the purchase went right. The announcement says nothing about disputes or liability. | [Mastercard press release, 2026-09](https://www.mastercard.com/global/en/news-and-trends/press/2026/september/new-trust-and-intelligence-services.html) |
| **Mastercard: Verifiable Intent.** A "tamper-resistant record of what a user authorised", co-developed with Google. | Spec open-sourced (Mar 2026); Agent Pay integration "in the coming months" | Records what the user allowed. Mastercard says "if a dispute occurs, all parties can rely on a clear audit trail". Its published description covers authorization, not what happened after payment. | [Mastercard Verifiable Intent story, 2026-03](https://www.mastercard.com/sg/en/news-and-trends/stories/2026/verifiable-intent.html) |

## Banks

| Rule | Status | What it means for agent disputes and refunds | Source |
|---|---|---|---|
| **Wells Fargo: AI agents in the Online Access Agreement** (section 15). "Unless otherwise provided by law or regulation", an agent's instructions "are deemed to have been initiated and authorized directly by you, without further verification". | In force since 24 Nov 2026 | You're "solely responsible" for "actions resulting from incomplete, inaccurate, or manipulated inputs" and for the agent "exceeding the authority granted by you". The bank does "not monitor, screen, or review AI Agent activities". | [Wells Fargo Online Access Agreement](https://www.wellsfargo.com/online-banking/online-access-agreement/) |

## United States: regulators and law

| Rule | Status | What it means for agent disputes and refunds | Source |
|---|---|---|---|
| **Regulation E: unauthorized transfers** (12 CFR 1005.2(m) and official interpretation 2(m)-2). A transfer by someone you gave access to isn't "unauthorized"; if they exceed the authority given, "the consumer is fully liable" until you notify the bank. | In force. No CFPB guidance on AI agents found. | Nobody has said yet whether giving an agent your access counts the same as giving it to a person. Reg E's error rules don't cover goods that never arrived. | [CFPB eRegulations: Regulation E 1005.2](https://www.consumerfinance.gov/rules-policy/regulations/1005/2/) |
| **Regulation Z: billing errors** (12 CFR 1026.13). Covers property or services "not delivered to the consumer or the consumer's designee as agreed". | In force | On US credit cards, non-delivery is a billing error; written notice within 60 days of the first statement showing it. | [CFPB eRegulations: Regulation Z 1026.13](https://www.consumerfinance.gov/rules-policy/regulations/1026/13/) |
| **GENIUS Act** (payment stablecoins, Public Law 119-27). Issuers must be able to comply with lawful orders to seize, freeze or burn coins. | Law since 18 Jul 2025 | The text has no refund, dispute or chargeback right, so a buyer has no built-in route back from a dishonest seller. | [GENIUS Act text, govinfo.gov](https://www.govinfo.gov/content/pkg/PLAW-119publ27/html/PLAW-119publ27.htm) |
| **NY DFS: request for information on consumer-facing agentic AI.** 26 questions, including how an agent's permission is "documented, transmitted, and maintained as evidence of permission to act". | Open for comment until 16 Feb 2027 | Names "making unwanted purchases" as a harm, and notes policies that "place the risk of harm on consumers". No question on disputes or refunds. | [NY DFS industry letter, 2026-12](https://www.dfs.ny.gov/industry-guidance/industry-letters/il20261203-Request-for-Information-Regarding-Consumer-Facing-Agentic-AI) |
| **Senator Gallego's letter to regulators** (CFPB, OCC, FDIC, Federal Reserve). Asks them to "distinguish legitimate customer-directed activity from unauthorized autonomous activity". | Letter dated 2 Dec 2026, released 3 Dec; no published reply found as of 17 Dec | A question, not a rule. It asks where an agent's authority ends, which decides who pays when an agent goes past it. | [Senator Gallego press releases](https://www.gallego.senate.gov/news/press-releases/) (3 Dec 2026; read via published copies, as the site blocks automated reading) |

## United Kingdom and European Union

| Rule | Status | What it means for agent disputes and refunds | Source |
|---|---|---|---|
| **UK: APP fraud reimbursement** (Faster Payments and CHAPS). Refunds of up to £85,000 for people tricked into sending a payment. | In force since 7 Oct 2024 | Excludes disputes with a real seller (goods not received or faulty), which go under consumer law. Written around a person being tricked; no guidance on agents. | [PSR consumer guide](https://www.psr.org.uk/information-for-consumers/app-fraud-reimbursement-protections/) |
| **EU: Payment Services Regulation** (with PSD3). Payee name checks; a payment a fraudster initiates or changes counts as unauthorised; full refund when someone posing as your bank or payment provider tricks you, if you report it to the police and the provider. | Political deal 27 Nov 2025; not in force | Written for a person being tricked. How it applies when an agent is tricked is open. | [European Parliament press release, 2025-11](https://www.europarl.europa.eu/news/en/press-room/20251121IPR31540/payment-services-deal-more-protection-from-online-fraud-and-hidden-fees) |

## What the tracker shows so far

- **Who is liable when an AI agent makes a purchase?** In the written rules so
  far, mostly the person who set the agent up: Visa's cardholder rule and Wells
  Fargo's terms say so directly. Regulators are asking questions (NY DFS,
  Senator Gallego) but haven't answered them.
- **Dispute rights depend on the rail.** Cards keep their dispute process, with
  no agent-specific reason. Bank transfers have narrow error rules. Stablecoins
  have none in US law. More on this:
  [what you can claw back on each rail](/blog/card-push-stablecoin-what-agent-can-claw-back).
- **Do PCI DSS and PSD3 apply to AI agent payments?** PCI DSS does, for
  companies enabling agent payments on Visa (4.1.23.1). The EU's new rules
  aren't in force yet and don't mention agents in the parts we've read.
- **Nothing covers a seller's false claims after payment.** The rules record what
  the user allowed and who answers for the agent. None of them checks whether
  the agent believed a fake refund or paid a "new bank account". That is what
  [Chargeback OS](/example) tests.

## Not listed yet

These are announced or reported, but we haven't read the original text, so
they're not in the tables:

- American Express Agent Purchase Protection (announced April 2026). We'll add
  it once we've read Amex's terms in full.
- Mastercard's rulebooks and Chargeback Guide: we couldn't download them.
- EMVCo's draft agentic payments framework (draft, reported September 2026).
- The EU's final PSR and PSD3 text, and its exact dates.
- Other banks' agent terms reported by the press.

Related: [what agentic payments are](/blog/what-are-agentic-payments),
[who pays when an agent gets it wrong](/blog/who-pays-when-agents-get-it-wrong),
[banks' AI-agent terms](/blog/authorized-agent-not-authorized-transaction).

Not legal advice. Spotted a rule we've missed? It goes in next week's update
once we've read the original.
