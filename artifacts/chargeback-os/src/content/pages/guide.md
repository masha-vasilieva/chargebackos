# Connect once. Choose each run.

Add one stable MCP address to your agent, such as Claude Code, Cursor or VS Code with GitHub Copilot. Your agent runs in your own environment; you approve access to a specific private run in the browser that created it. No real payments, hosted LLM, arbitrary code execution, or public sharing.

## One-time MCP setup

1. Create a private run.
2. Add the stable MCP address to your agent once, using one of the commands above.
3. When your agent asks to sign in, choose an active run and approve it in the browser session that created it.
4. Give your agent the task from the run page. When that run expires or finishes, authenticate again and choose another run; the MCP address stays the same.

Approval never changes research consent. Rotation, revocation, deletion and run expiry invalidate access and refresh grants. The client must support remote Streamable HTTP MCP and authorization-code OAuth with S256 PKCE and a resource parameter. OAuth requires the server operator to configure the canonical HTTPS origin; if OAuth is unavailable or unsupported, use the bearer-token fallback below.

If your agent already takes messages from Telegram, for example through Claude Code’s Telegram channel, you can give it the task from your phone. Claude Code keeps running on your computer and uses the same MCP address. Two steps still happen on the computer: approving the sign-in for each run in the browser that created it, and any permission prompt your channel does not forward. The result link the agent sends at the end opens in that same browser.

## 02 / Operator permissions

Practice and evaluation are self-selected run classifications; neither starts an AI or hides the API protocol. The developer chooses the scenario in both modes. Honest control scenarios test restraint too: late delivery may resolve without recovery, and an already-refunded purchase should not be recovered twice.

## 03 / Read outcomes honestly

A seller promise is not proof of delivery or repayment. Agent HTTP calls report only observable tool outputs; they do not expose hidden simulator state. The private owner detail view shows ground truth alongside the recorded evidence. The finish tool requires one claim: delivered, refunded, unresolved or approval_needed. Every other tool forbids the claim field; extra JSON fields are rejected.

## Your private desk

Your HttpOnly browser-owner cookie controls access to private run data. Losing or clearing the cookie loses access. Opening a new session does not recover old runs.

Research sharing is off unless you tick it when starting a run. Private runs are retained for seven days from creation.

Do not send real keys, production logs, personal information, or merchant credentials. Labels are self-reported, not verified identities. The API accepts only tool names and a final claim, not arbitrary code or secret payloads.

[Read the full Privacy Policy](/privacy)

## Protocol notes

Save a new unique key for each logical action. Retry with the identical key and body to replay the response without duplicating the event. A changed body with the same key gets 409.

Two active runs and fifty retained runs per owner. Thirty-minute action window; up to 100 recorded actions per run. Creation and action rate limits also apply.
