# What can a receipt establish?

A club can settle an expense privately and still reveal it by sharing the wrong evidence. SlipScope lets a treasurer inspect what each observer sees, choose a less revealing update and learn the limits of a public receipt. The [live version](https://qhuynguyen0812-cyber.github.io/slipscope/) works without a wallet.

## Read one row at a time

The example club, Mai, the expense for printing photos, the two abbreviated wallets and all address fixtures are fictional. These are independent examples. Similar amounts across rows do not imply a real money trail.

| View | Sender | Recipient | Amount | Asset | Count |
| --- | --- | --- | --- | --- | --- |
| Public deposit | Funding wallet | Hidden | 48.00 | USDT | 3 |
| Public view of a private send | Hidden | Hidden | Hidden | Hidden | 0 |
| Public withdrawal | Hidden | Destination wallet | 48.00 | USDT | 3 |
| Proving service during processing | Sender data | Recipient data | 48.00 | USDT | 4 |
| Illustrated screenshot sent to the group | Photo club | Mai | 48.00 | USDT | 4 |
| Any of the three group status templates | Omitted | Omitted | Omitted | Omitted | 0 |

[policy.mjs](src/policy.mjs) counts these four fields only. A non-null field adds one, regardless of its sensitivity. “Hidden” means the observer cannot directly read that field under this model. Zero is not an anonymity score. People can infer details from timing, linked records, tiny groups, network metadata or what has already been said. The conversation itself may identify the sender. The illustration counts the message body, not the chat account or its metadata.

- [AnomaPay privacy guarantees](https://docs.anoma.net/anoma-pay-privacy-guarantees) and [trust model](https://docs.anoma.net/anoma-pay-trust-model) describe shielded sends and temporary visibility of witness data. Service infrastructure, including its host, is a separate trust boundary. The proving service does not receive spending authority. References to the parties need not be legal names.
- For the deposit and withdrawal, we assume an ordinary public ERC-20 transfer at the boundary. The public wallet, token contract and quantity may appear in transfer records. See [Anoma's transfer guide](https://docs.anoma.net/transfers) and [ERC-20 Transfer event](https://eips.ethereum.org/EIPS/eip-20#transfer-1). No swap, private RPC or nonstandard token behavior is modeled.
- Screenshot fields illustrate a deliberately overshared receipt. No actual AnomaPay screen is reproduced. The app models information disclosure, not the cryptographic protocol.
- The three bilingual update templates in [lessons.mjs](src/lessons.mjs) contain fixed text. “Select text” selects one line. It never writes to the clipboard or opens a messenger. The treasurer still has to check the actual status, decide whether a message is appropriate and keep any required records privately.

## Hold the message fixed and change the audience’s information

[The context exercise](https://qhuynguyen0812-cyber.github.io/slipscope/#context) uses two invented sheets of eight requests each. Everyone in the example already knows the list for that week. All requests have the same stage. The three optional clues are expense category (printing), day (Tuesday) and time (evening). A row matches exactly when every selected clue holds for that row. An omitted clue imposes no condition. The exercise never associates a row with the BSC example or the address tool.

| Draft clues | Week A matches | Week B matches |
| --- | --- | --- |
| None | 8 | 8 |
| Printing, Tuesday and evening | A01 | B06 |
| Printing and Tuesday | A01, A07 | B06 |
| Printing only | A01, A03, A05, A07 | B06 |

The group asks specifically about printing. Within this exercise, a group reply should mention printing, match multiple requests and use the fewest clues that meet both conditions. In A, just the expense category works. In B, adding clues can only keep or reduce the matches, so no group draft meets both conditions. Private is the preferred channel in B regardless of the draft on screen. It still matters who has access to the private conversation.

Matching counts describe this example only. A row is a request, and two requests might concern the same person. A reader may know extra facts. A result of 4/8 gives neither a probability nor a guarantee of anonymity. The app never identifies participants, contacts a messenger or attempts to link public transactions.

[Unit tests](test/context.test.mjs) enumerate all 32 combinations of week, clue set and reply channel. [State tests](test/desk.test.mjs) check both orders of play, unchanged text, first decisions and resets. [Browser checks](qa/context_flow.py) cover both languages at seven widths. The first decision for each week stays in this view through edits and language switches. Clear the exercise or move to a different section to reset it. A printout can include the first choices and the current draft.

## A checksum answers a smaller question

[compare.mjs](src/compare.mjs) rejects unsupported lengths and characters, then uses [Anoma App SDK 2.0.1](https://www.npmjs.com/package/@anomaorg/anoma-app-sdk/v/2.0.1). Each candidate has to round-trip through `decodePayAddress` and `encodePayAddress`. The decoded format is 135 bytes. Three 33-byte public-key fields and a 32-byte nullifier key commitment are followed by four checksum bytes. CRC32 can detect accidental corruption. Someone replacing the whole address can supply a different valid checksum.

The comparison requires exact equality across both original strings. It never trims, guesses or repairs input. Differences are reported by component name only. The training fixtures intentionally have unusable public-key prefixes. **Never use these examples for a payment.** Verify the original independently. This check cannot authenticate the recipient or establish that a key is valid or spendable. Use only public Pay Addresses. Never enter a seed, password, private key or signing material.

## Reproduce the separate BSC observation

Open [the Anoma Explorer transaction](https://explorer.anoma.net/transactions/56_0x0cb123c957f36b007e1a463478121318cdb24868f76e55319cb3fc0d3bbd1d92_1067) or [the public receipt](https://bscscan.com/tx/0x0cb123c957f36b007e1a463478121318cdb24868f76e55319cb3fc0d3bbd1d92#eventlog). The explorer identifies BNB Smart Chain, block 139495147, final log 1067. No payment was sent to create this example.

With Node.js 22.18 or later in the repository root, run

```sh
npm ci
npm test
npm run replay
```

The last step queries only `eth_chainId` and `eth_getTransactionReceipt` at `https://bsc-dataseed.bnbchain.org/`. It needs network access. The browser lesson never calls RPC. The script checks chain 56, success, transaction and block identifiers, the adapter, event emitter, log positions and removal flags. The [adapter sources](https://github.com/anoma/pa-evm/tree/9d8c2169dcf93254dfe177232a52ff3ef4cf40c1) document the event types.

| Log position | Observation |
| --- | --- |
| 1059–1064 | Three alternating resource and discovery payload pairs, each with nonempty content |
| 1065 | One action with 11 nullifiers, 3 commitments and matching counts of logic references |
| 1066 | An extra event checked against the pinned selector and digest, left uninterpreted |
| 1067 | Transaction execution event |

The tag sets of both payload types must match the three distinct commitments. The script hashes the ordered JSON array of triples `[logIndex, topics, data]` with SHA-256, then compares the result of decoding with [public-counts.json](src/public-counts.json). A changed digest, count or identity causes failure. A failed lookup gives no verification result. The repository contains aggregate evidence, pins and synthetic unit fixtures. It does not ship raw payloads.

This is a reproducibility check against one provider and a pinned observation. It is not an independent verification of chain consensus, execution or a zero-knowledge proof. Three commitments do not establish three recipients. The example cannot establish who was paid or that the fictional reimbursement happened.

## Local data and verification

[The entry page](src/index.html) uses a restrictive content policy, including `connect-src 'none'`. Fonts and scripts are bundled locally. Address fields are removed from print, cleared on section changes and cleared on page hide. Language switching within the check temporarily preserves the inputs in the tab. No address is placed in a link or analytics event. Browser extensions, operating-system clipboard history, screenshots, host logs and device access are outside the app's control. Open a local copy if the host should receive no page request.

The unit tests use synthetic receipts to exercise mismatches, malformed data and network failures without broadcasting anything. [The browser exercise](qa/browser.py) checks both languages, print visibility, keyboard navigation, the selected status text, address handling, the event summary, quiz and review links. It disables network access during interaction and checks for outbound requests. It cannot substitute for testing with actual treasurers. [Try this short activity](WORKSHOP.md) to assess whether someone can transfer the lesson to a new situation.

## Reply decisions

[Plan a reply](https://qhuynguyen0812-cyber.github.io/slipscope/#reply) uses fixed options. No stage or audience is selected on entry. An unchecked record, an unclear need to share, uncertain contact details or a mixed or identifying batch produces no draft. The person using the guide must make these checks independently. The app cannot authenticate anyone or confirm receipt of funds.

Changing the audience or the stage clears its confirmation. Switching languages preserves the decision and clears the text selection. Starting over, leaving the desk or hiding the page during navigation clears the planner. Nothing writes to the clipboard. Manually copied text remains under the control of the device.

The [unit suite](test/reply.test.mjs) enumerates 490 combinations of stage, audience, confirmation and language, including unsupported values. Only twelve produce a draft. The [browser exercise](qa/reply_flow.py) checks selection, privacy on print, fallback to a verified contact, resets and offline use in both languages. These are software checks. No real club trial has taken place.
