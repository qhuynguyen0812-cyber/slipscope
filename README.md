# SlipScope

**One screenshot can reveal what a shielded transfer hides.** SlipScope gives student club treasurers a quick rehearsal before they share a reimbursement update.

[Try the bilingual lab](https://qhuynguyen0812-cyber.github.io/slipscope/) · [Plan a reply](https://qhuynguyen0812-cyber.github.io/slipscope/#reply) · [Compare two club lists](https://qhuynguyen0812-cyber.github.io/slipscope/#context) · [Check a public Pay Address](https://qhuynguyen0812-cyber.github.io/slipscope/#check) · [Inspect a BSC receipt](https://qhuynguyen0812-cyber.github.io/slipscope/#chain) · [Method and sources](METHOD.md)

![The club reimbursement shown from the public chain’s perspective](media/rehearsal.png)

## A 90-second walkthrough

1. A student club owes Mai 48 USDT for prints. Open **Rehearse**. Compare the public view of a private AnomaPay send with a deposit and a withdrawal. Try **Proving service** to see the current trust boundary.
2. Choose **Group chat**, then **Status only**. Pick a practice stage and press **Select sample**. The note starts at **Requested** each time you reopen it. Changing the language keeps the chosen stage. Check the wording against the ledger before copying. Each template omits all four fields shown in the screenshot. Timing and the conversation can still give clues. Keep the receipt in a restricted ledger.
3. Open **Check address → Replaced**. Two synthetic copies have a long common prefix and both pass the SDK format check. SlipScope detects that a component differs. **Typo** shows a broken checksum. Nobody needs to paste a real address.
4. Open **BSC evidence**. Inspect the public event positions. Three commitments do not establish three recipients. Try the four-question **Quiz** and print the recap. Switch between English and Vietnamese with **VI / EN** at any point.

**Can a note with zero payment fields still give the request away?** [Try the two-week exercise](https://qhuynguyen0812-cyber.github.io/slipscope/#context). Remove the day and time. Choose a channel, then switch weeks without changing the draft. “Printing” matches four requests in week A and just B06 in week B. The table shows which rows still fit and why an update that works for one group may call for a private reply in another. The lists are fictional.

The lesson is about what to disclose. It never signs, sends, or prompts for a wallet. It runs locally after loading. The site does not send address inputs, load third-party scripts, or use analytics or browser storage. External links open only on request. The web host still receives ordinary page requests.

**Short on time?** [Try the five-minute club exercise in English or Vietnamese](WORKSHOP.md).

## From a lesson to a reply

[Open the treasurer’s desk](https://qhuynguyen0812-cyber.github.io/slipscope/#reply). A travel request is under review. The group asks about it, but only one member travelled. Choose **In review → Whole group → One case or mixed stages**. The desk withholds the group draft. Try **Check a private reply**. A private draft appears only after you confirm that you have independently verified the contact.

Switch to **Processed**. The line disappears until you check again. Unsure of the stage? Choose **Not checked**. A public event alone cannot confirm this refund. For a group update, the stage must apply to the whole batch and the message must avoid singling anyone out.

![The desk withholding a group update about a single request](media/reply.png)

## Run it

The built site is in [docs/](docs/). Open `docs/index.html` locally, or serve that directory. The same files run on GitHub Pages. No signup, RPC key or assets from a CDN are required.

For a source rebuild, use Node.js 22.18 or later and npm.

```sh
npm ci
npm test
npm run build
```

The unit suite is offline. The optional **read-only** command below checks one public transaction against a pinned snapshot. It contacts BNB Chain’s public RPC endpoint and exits unsuccessfully on a network error, wrong chain, malformed receipt, changed event data or different public counts.

```sh
npm run replay
```

For the optional browser checks, install Python 3.11 and Playwright with its Chromium browser in an isolated environment. Then run `python qa/browser.py`, `python qa/context_flow.py` and `python qa/reply_flow.py`. All three scripts open the built site with the network disabled. Alternatively, pass a local HTTP URL as the first argument to cut the network after initial load. The checks cover narrow screens, both languages, mistaken and correct answers, data clearing, keyboard use, and requests during interaction.

## What is real?

| Part | Evidence | Limit |
| --- | --- | --- |
| Rehearsal | [AnomaPay’s privacy guarantees](https://docs.anoma.net/anoma-pay-privacy-guarantees) and [trust model](https://docs.anoma.net/anoma-pay-trust-model) | A four-field teaching model using invented details |
| Context exercise | Two fictional lists, all eight clue combinations and two reply options | Counts describe the supplied rows only. Other knowledge can narrow the matches |
| Reply planner | Three recorded stages, two audiences and a hold option | Based on local choices only. No ledger lookup, contact verification or message delivery |
| Address tool | [Anoma App SDK](https://docs.anoma.net/sdk-overview) v2.0.1 decodes and re-encodes two strings locally | Format and equality checks cannot establish ownership or spendability |
| BSC evidence | [Anoma Explorer record](https://explorer.anoma.net/transactions/56_0x0cb123c957f36b007e1a463478121318cdb24868f76e55319cb3fc0d3bbd1d92_1067) and [replay code](tools/replay.mjs) | An independent transaction. No attempt to identify the participants or link them to the lesson |
| Learning check | Four questions and review links in both languages | No account, analytics or claim of measured user impact |

See [the technical notes](METHOD.md) for assumptions, reproduction steps, and limitations. [See a sample update in Vietnamese](media/status-vi.png).

## How it is built

- [src/policy.mjs](src/policy.mjs) projects a synthetic reimbursement for a chosen observer.
- [src/context.mjs](src/context.mjs) matches the selected clues. [src/desk.mjs](src/desk.mjs) keeps the first answer for each week in memory until reset or a change of section.
- [src/reply.mjs](src/reply.mjs) separates channel decisions from fixed templates. [The browser test](qa/reply_flow.py) follows a private fallback and a batch update.
- [src/compare.mjs](src/compare.mjs) checks Pay Addresses without handling secrets.
- [src/evidence.mjs](src/evidence.mjs) uses public counts only. The Node replay is separate from the browser bundle.
- [test/](test/) contains unit tests including synthetic ABI fixtures and altered receipt cases. [qa/](qa/) covers the full browser journey.

## Attribution

Project lead **Quang Huy**. Entry for the BNB Privacy Hackathon, AnomaPay track. OpenAI Codex assisted with the design, implementation, English and Vietnamese copy, testing, documentation, and preparation of the demo. The exercise is independent of Anoma and BNB Chain. No participant testing is claimed.

Original work is available under [MIT](LICENSE). Bundled packages retain [their own licenses](docs/THIRD-PARTY.txt). The two typefaces include [OFL notices](docs/fonts/).
