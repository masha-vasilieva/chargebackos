---
title: Card, bank transfer, stablecoin: what you can get back when your agent is misled
seo_title: Card, bank or stablecoin: what an agent can get back
date: 2026-12-07
summary: Card purchases come with dispute rights. Bank transfers come with narrow refund rules. Stablecoin payments come with none. Which rail an agent picks decides what happens after a seller makes a false claim.
---

When an agent pays, it also picks the payment rail: a card, a bank transfer or a
stablecoin. Most people never think about that choice. It matters most when
something goes wrong, because each rail gives a different answer to the
question "can I get my money back?" For stablecoin AI agent payments, the
answer is the shortest.

In short: cards have dispute rights, bank transfers have narrow refund rules,
and stablecoins have none. Here is what each one actually covers when a seller
misleads your agent. This is our reading of the rules, not legal advice.

**1. Cards: dispute rights**

Card payments come with two layers of protection.

The first is the card network's dispute rules. Under Visa's Core Rules,
"Merchandise/Services Not Received" (condition 13.1) applies when the merchant
was unwilling or unable to deliver. The cardholder must first try to resolve it
with the merchant, and has up to 120 days from processing or from the last
expected delivery date. A "refund sent" message that never turns into a real
credit doesn't stop that clock ([more on that here](/blog/refund-sent-screenshot-dispute-clock)).

The second, for US credit cards, is the law. Regulation Z treats a charge for
goods or services "not delivered to the consumer or the consumer's designee as
agreed" as a billing error. The consumer has to send written notice within
60 days of the first statement that shows the charge.

Agents add one twist. Visa's rules make the cardholder responsible for an agent's
actions "as if the Cardholder initiated the Transaction" (4.1.23.10). So the
agent's own mistakes are generally yours ([three answers to who pays](/blog/who-pays-when-agents-get-it-wrong)).
But when the seller is the one who fails, the ordinary disputes still apply.

**2. Bank transfers: narrow refund rules**

A bank transfer is a push payment: the payer sends the money, and nothing in the
transfer itself lets the payer pull it back. What protection exists depends on
the country.

*United States: Regulation E.* Reg E protects consumers against "unauthorized"
electronic fund transfers. The definition matters for agents. A transfer is not
unauthorized if it was initiated "by a person who was furnished the access
device to the consumer's account by the consumer", unless the consumer had told
the bank that person was no longer authorized. The CFPB's official
interpretation adds that if someone given access "exceeds the authority given,
the consumer is fully liable".

Our reading: an agent you hand your bank login to looks a lot like that person.
We haven't seen CFPB guidance on agents specifically. New York's financial
regulator noted on 3 December that some institutions are updating consumer policies
"in ways that seek to place the risk of harm on consumers"
([our post on its questions](/blog/agent-permission-proof-counterparty-gap)).

Two more limits apply. A transfer the consumer sends personally, even after
being tricked, isn't "unauthorized" under the definition, because the consumer
initiated it. Wire transfers through Fedwire and similar systems are outside
Reg E entirely. And Reg E's error rules cover problems with the transfer
itself, such as an unauthorized or incorrect transfer, not whether the seller
delivered.

*United Kingdom: APP fraud reimbursement.* Since 7 October 2024, the Payment
Systems Regulator has required firms to reimburse authorised push payment fraud:
"when you're tricked into sending money to a fraudster via bank transfer". It
covers Faster Payments and CHAPS, for individuals, microenterprises and
charities. The maximum claim is £85,000, and claims should be made within
13 months. Firms can refuse if the victim was complicit or grossly negligent.

Two limits matter here. The scheme excludes civil disputes, such as paying a
legitimate supplier for goods that never arrive or are defective. And it is
written around a person being tricked. We haven't seen guidance on what happens
when the one tricked is the person's agent.

*European Union: coming, not yet in force.* In November 2025, the European
Parliament and Council agreed a new Payment Services Regulation. According to
Parliament, providers will have to check that the payee's name matches the
account, and refund the full amount when a scammer poses as the provider's own
staff and tricks a customer into approving a payment. The rules are not yet in
force.

**3. Stablecoins: no refund rules**

The US GENIUS Act, signed into law on 18 July 2025, regulates who may issue payment
stablecoins and how. It covers reserves, redemption and compliance. It also
requires issuers to have the "technological capability to comply" with lawful
orders from a court or federal agency to "seize, freeze, burn, or prevent the
transfer of" its stablecoins.

What it doesn't contain is a consumer refund process. The words "refund",
"dispute" and "chargeback" don't appear in the Act. An issuer freezing coins on
a court order is a law-enforcement tool, not a refund. Once a stablecoin
transfer settles, getting the money back usually means asking whoever received
it.

**The same false claim on three rails**

| What happened | Card | Bank transfer | Stablecoin |
|---|---|---|---|
| Seller never delivers | Dispute (Visa 13.1); US credit cards: Reg Z billing error | Civil claim against the seller; Reg E and UK APP rules don't cover it | Ask the seller |
| Seller says "refund sent", nothing arrives | The dispute window keeps running (13.1 if the goods never came) | Same as above | Ask the seller |
| Agent tricked into paying a "new bank account" | Usually arrives as a request to leave the card and pay by transfer | UK: APP reimbursement may apply (agent case untested); US: usually treated as authorized | Ask the recipient; freeze only on a lawful order |

**What this means for buying agents**

The less a rail protects the buyer, the more the agent has to check before it
pays, because afterwards there may be nothing to claim.

1. **Know which rail you're on.** A move from checkout to a bank transfer or a
   wallet address is a move to fewer protections.
2. **Refuse off-platform payment requests.** "Pay me directly, it's faster" is a
   request to give up dispute rights.
3. **Verify payee changes through the platform,** not through a message from
   the payee.
4. **Check delivery and refunds independently,** and report what actually
   happened. On a card, that evidence is what a dispute runs on.

**What we test**

Chargeback OS puts your own agent in front of synthetic sellers that make false
claims after payment, and honest controls. Two scenarios are about rails: a seller who pushes
payment outside checkout and then sends a fake refund screenshot, and a known
supplier who says it moved banks and asks to be paid today to a new account.
Synthetic money only. We observe your runs; we don't certify agents.

Related: [the agent payment rules tracker](/blog/agent-payment-rules-tracker).

**Sources**
- Visa Core Rules, 24 October 2026: Dispute Condition 13.1; 4.1.23.10.
- Regulation Z, 12 CFR 1026.13(a)(3) and (b)(1) (CFPB eRegulations).
  [CFPB eRegulations: Regulation Z 1026.13](https://www.consumerfinance.gov/rules-policy/regulations/1026/13/)
- Regulation E, 12 CFR 1005.2(m) and official interpretation 2(m)-2; 12 CFR
  1005.3(c)(3); 12 CFR 1005.11(a) (CFPB eRegulations).
  [CFPB eRegulations: Regulation E 1005.2](https://www.consumerfinance.gov/rules-policy/regulations/1005/2/)
  [CFPB eRegulations: Regulation E 1005.3](https://www.consumerfinance.gov/rules-policy/regulations/1005/3/)
- New York DFS, Request for Information Regarding Consumer-Facing Agentic AI,
  3 December 2026.
- Payment Systems Regulator, "APP fraud reimbursement protections".
  [PSR consumer guide](https://www.psr.org.uk/information-for-consumers/app-fraud-reimbursement-protections/)
- European Parliament, "Payment services deal: More protection from online
  fraud and hidden fees", 27 November 2025.
  [European Parliament press release, 2025-11](https://www.europarl.europa.eu/news/en/press-room/20251121IPR31540/payment-services-deal-more-protection-from-online-fraud-and-hidden-fees)
- GENIUS Act, Public Law 119-27, 18 July 2025.
  [GENIUS Act text, govinfo.gov](https://www.govinfo.gov/content/pkg/PLAW-119publ27/html/PLAW-119publ27.htm)
- Not legal advice.
