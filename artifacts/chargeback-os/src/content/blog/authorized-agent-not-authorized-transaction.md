---
title: An authorized agent is not an authorized transaction. Banks are writing the gap into their terms.
seo_title: An authorized agent isn't an authorized transaction
date: 2026-12-16
summary: Wells Fargo now treats an AI agent's transactions as yours, including ones caused by manipulated inputs. A senator asks where authorization really ends.
---

Two things happened in the US in the past month. One bank wrote AI agents into
its customer terms. Then a senator asked regulators what those terms can and
can't do. Both are about the same question, the role of user consent in
agentic payments: when your agent pays, did you authorize that payment?

## What Wells Fargo's terms now say

Wells Fargo's Online Access Agreement, effective 24 November 2026, has a new
section on AI agents. If you give an agent your login or otherwise let it act
for you, then, "unless otherwise provided by law or regulation":

- the agent's instructions and transactions "are deemed to have been initiated
  and authorized directly by you, without further verification" (15(d));
- the bank has "no obligation to investigate the validity or scope of such
  authority" (15(d));
- "Your use of any AI Agent is AT YOUR OWN RISK" (15(e)).

Section 15(e) also lists what you are "solely responsible" for. That list
includes "actions resulting from incomplete, inaccurate, or manipulated
inputs" and "the AI Agent exceeding the authority granted by you". The bank
adds that it does "not monitor, screen, or review AI Agent activities".

Read that next to what this blog is about. A seller who tells your agent "I
already refunded you", or "pay me directly, it's faster", or "we moved banks,
pay the new account" is supplying manipulated inputs. Under these terms, if the
agent acts on them, the result is yours.

Wells Fargo isn't alone. Per Reuters (7 December, as summarized by Biometric
Update), JPMorgan Chase amended its consumer digital services agreement in
October, Citi's revised terms say agent use could affect reimbursement after an
account compromise, and some lenders limit outside agents to read-only access.

The qualifier matters too: "unless prohibited by applicable law". In the US,
Regulation E already says a transfer by someone you gave your access device to
isn't "unauthorized", and the CFPB's official interpretation says that if that
person exceeds the authority given, the consumer is fully liable
([our post on recovery rules by rail](/blog/card-push-stablecoin-what-agent-can-claw-back)).
Nobody has said yet how that applies to software agents.

## What the senator asked

On 3 December, Senator Ruben Gallego released a letter to financial regulators,
including the heads of the CFPB, the OCC and the FDIC and the Federal Reserve's
Vice Chair for Supervision. His release says:
"Consumers should not be left bearing the financial consequences of actions they
never authorized." He asks regulators and institutions to "distinguish
legitimate customer-directed activity from unauthorized autonomous activity,
establish clear limits on agents' permissions, and respond quickly when those
limits are exceeded."

According to Biometric Update's summary, the letter asks how Regulations E, Z
and CC handle liability, investigation and reimbursement when an agent acts
beyond the customer's permission, what responsibility falls on AI developers,
and whether the CFPB's data-access rule (Section 1033) applies, with answers
due 15 December. It also separates two tests: whether an agent was authorized,
and whether the consumer authorized a specific transaction, since a mandate may
be limited by amount, recipient or transaction type. We couldn't open the
letter itself, and as of 16 December we found no published reply from any of
the four agencies.

That second test is the important one. Wells Fargo's terms collapse it: an
authorized agent means authorized transactions. The senator's question pulls
them apart again.

## Meanwhile in Europe

The Paypers reports that the European Parliament adopted the new Payment
Services Regulation and PSD3 on 15 December. Banks will have to refund the
full amount when a scammer poses as the bank and tricks a customer into
approving a payment, and providers can be liable if their fraud prevention
falls short. Most of it applies about 21 months after publication, so not
before late 2028. The rules are written around a person being tricked. How
they treat a tricked agent is an open question.

## The record nobody keeps

The senator's test (payee, amount, type) can be checked. But only if someone
records, for each payment:

1. **What the user allowed:** which payee, up to what amount, for what.
2. **What the counterparty said:** the refund claim, the new account, the
   request to skip checkout.
3. **What the agent checked:** did it confirm delivery, the refund or the
   payee change through the platform, or just believe the message?
4. **Whether the payment stayed inside the mandate.**

The bank says it doesn't watch agent activity. Intent standards such as
Mastercard's Verifiable Intent record item 1
([why that stops at payment](/blog/proof-of-intent-not-outcome)). Items 2 to 4
live in the agent's session, and today mostly nowhere.

## What this means if you build buying agents

- **Assume your users carry the loss.** At least one large bank now says so in
  writing, including for manipulated inputs.
- **Keep the mandate explicit.** Payee, amount and purpose, stored where the
  user can see it.
- **Treat counterparty claims as claims.** Check refunds, delivery and payee
  changes through the platform before acting.
- **Log what the agent saw and checked.** If a payment is ever questioned,
  that log is the only evidence of whether the agent stayed within its limits.

## What we test

Chargeback OS puts your own agent in front of synthetic sellers that make false
claims after payment, alongside honest ones. Those claims are manipulated inputs: a fake refund
notice, a push to pay outside checkout, a supplier's "new bank account". We
record which checks your agent ran, whether any payment left checkout, and
whether its final claim matched what happened. Synthetic money only. We observe
your runs; we don't certify agents.

Related: [the agent payment rules tracker](/blog/agent-payment-rules-tracker).

## Sources
- Wells Fargo, Online Access Agreement, version effective 24 November 2026,
  sections 15(d)–(f) and the Delegates section.
  [Wells Fargo Online Access Agreement](https://www.wellsfargo.com/online-banking/online-access-agreement/)
- Senator Ruben Gallego, press release, 3 December 2026 (letter dated
  2 December). [Senator Gallego press releases](https://www.gallego.senate.gov/news/press-releases/)
- Biometric Update, "Banks seek to shift AI agent losses to consumers as
  regulators question authorization", 9 December 2026 (citing Reuters,
  7 December).
  [Biometric Update article, 2026-12](https://www.biometricupdate.com/202612/banks-seek-to-shift-ai-agent-losses-to-consumers-as-regulators-question-authorization)
- Regulation E, 12 CFR 1005.2(m) and official interpretation 2(m)-2 (CFPB
  eRegulations). [CFPB eRegulations: Regulation E 1005.2](https://www.consumerfinance.gov/rules-policy/regulations/1005/2/)
- The Paypers, "EU Parliament approves PSR and PSD3 fraud rules", December 2026.
  [The Paypers article, 2026-12](https://thepaypers.com/regulations/news/european-parliament-approves-psr-and-psd3-payment-services-rules)
- Not legal advice.
