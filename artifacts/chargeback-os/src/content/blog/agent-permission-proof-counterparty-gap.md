---
title: New controls check the agent. Who checks the seller?
date: 2026-12-05
summary: New York's regulator asks how an agent's permission is documented, and Noah and Catena put limits on agents that pay suppliers. Both check the agent. Neither covers a seller or supplier who makes false claims.
---

Two announcements on 3 December came from very different places: a US state
regulator and a stablecoin payments company. Both focus on the same question:
can we prove the agent was allowed to act? Neither asks the question that comes
next: was the party the agent paid telling the truth?

**1. New York asks how an agent's permission is recorded**

The New York State Department of Financial Services (DFS) published a Request
for Information on consumer-facing agentic AI. It is addressed to the entities
DFS regulates and to other interested parties. "Financial purposes" is defined
broadly and includes buying goods and services.

The letter lists harms DFS is already worried about: "missing payments,
providing incorrect financial advice, and making unwanted purchases". It also
notes that some financial institutions are updating consumer policies "in ways
that seek to place the risk of harm on consumers".

Several of its 26 questions are about authorization:

- **Question 11:** can anyone tell an action taken by a person from one taken
  by an agent?
- **Question 13:** how do agent systems make sure an agent only takes actions
  the consumer authorized?
- **Question 15:** how is a consumer's authorization "documented, transmitted,
  and maintained as evidence of permission to act"? What should be captured,
  who in the "agentic stack" can keep it, and how do you show it wasn't
  changed without the consumer's consent?
- **Questions 16–18:** how agents are used for frauds and scams on consumers,
  how to stop unauthorized actions, and when an agent may not act in the
  consumer's interest, for example through prompt injection.

None of the 26 questions asks what happens when a purchase is authorized but
the goods never arrive, or a promised refund never posts. There is no question
on disputes, refunds or who pays. Responses are due by 16 February 2027.

**2. Noah and Catena put controls on agents that pay suppliers**

The same day, Noah, a stablecoin payments infrastructure provider, launched an
Agentic Finance Platform with Catena, which describes itself as a banking and
governance platform for AI agents. According to Noah's announcement, agents can
onboard suppliers, process invoices "while flagging anything missing or
unusual", pay suppliers, run payroll across borders and handle treasury
settlements.

The controls sit around the agent. Catena "verifies which agent is acting and
enforces the permissions, spending limits, approved counterparties and human
approvals set by each business". Payments run on Noah's regulated
infrastructure with fixed rules for compliance checks, foreign exchange and
local payout. If something falls outside the rules, the payment stops and a
person decides.

That is a serious set of controls on the agent. What the announcement doesn't
describe is how a counterparty gets approved in the first place, or what
happens when an approved one changes. If the agent itself onboards suppliers, the
approved list depends partly on how well it checks them. The announcement also
doesn't say what happens when a supplier emails new bank details, or how money
is recovered after a payout to the wrong place. Bank transfers and stablecoin
payouts are push payments. There is no card-style chargeback to fall back on.
Getting the money back usually means asking whoever received it.

**What both have in common**

Both focus on the agent. Was it really an agent? Did the person authorize it?
Did it stay inside its limits? Those are good questions.

The other side of the transaction gets much less attention. A seller says
"refund sent" when nothing was sent. A long-standing supplier writes that it
has moved banks and asks to be paid today. An invoice looks right but isn't. In
each case the agent is fully authorized and inside its limits. The problem is
that the counterparty's message is false, and the agent is the one reading the message.

A strong authorization record doesn't help there. If anything, it shows the
payment was approved. In an earlier post we argued that agents need an [outcome
record next to the intent record](/blog/proof-of-intent-not-outcome). The
[approval-record news of 2 December](/blog/agent-approval-records-after-payment)
strengthened the intent side. The news of 3 December does the same.

**What we test**

Chargeback OS puts your own agent in front of synthetic sellers and suppliers
that make false claims after payment, alongside honest controls. One scenario is exactly the
case above: a known supplier says it moved banks and asks to be paid today to a
new account, outside checkout. Its control is a supplier that changed its bank
details through the platform, where checkout pays the verified account. Other
scenarios cover non-delivery, fake refund claims and forged refund notices.
Synthetic money only. We observe your runs; we don't certify agents.

Related: [banks' AI-agent terms](/blog/authorized-agent-not-authorized-transaction), [what agentic payments are](/blog/what-are-agentic-payments), [the agent payment rules tracker](/blog/agent-payment-rules-tracker).

**Sources**
- New York State Department of Financial Services, Industry Letter, "Request
  for Information Regarding Consumer-Facing Agentic AI", 3 December 2026.
  [NY DFS industry letter, 2026-12](https://www.dfs.ny.gov/industry-guidance/industry-letters/il20261203-Request-for-Information-Regarding-Consumer-Facing-Agentic-AI)
- Noah, "Noah Launches Agentic Finance Platform, Giving AI Agents the Power to
  Move Money While Ensuring Humans Stay in Charge", 3 December 2026.
  [Noah announcement, 2026-12](https://noah.com/blog/noah-agentic-finance-platform)
