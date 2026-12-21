# Event — Stellar Hacks: Full Orbit (DoraHacks)

Fetched 2026-12-21 via Chrome (claude-in-chrome, rendered SPA). Sources:
- Details: https://dorahacks.io/hackathon/stellar-hacks-full-orbit/detail
- Rules ("Official Rules", last updated December 9, 2026): https://dorahacks.io/hackathon/stellar-hacks-full-orbit/rules. The Details page's "Official Rules" link points to this same Rules tab; there is no separate rules document.

Everything in quotation blocks below is **verbatim** from those pages. My notes are marked **Note:**.

## Snapshot (header of every tab)

> PRIZE POOL 10,000 USD
> EVENT TIMELINE (UTC+1) · Pre-registration 2026/12/10 17:00 · Submission 2026/12/14 17:00 · Deadline 2026/12/29 21:00 · Virtual
> HACKATHON TAGS Blockchain · Soroban · Rust · DeFi · Payments · Stablecoins · AI Agents · ZK
> PLATFORM TECHNOLOGY Stellar · Soroban
> SUBMISSION REQUIREMENTS GitHub/Gitlab/Bitbucket Link Required
> Host: Stellar Development Foundation · Builds 651 · Hackers 1542 (counts on 2026-12-21)

## Deadline

| Form | Time |
|---|---|
| As published (UTC+1) | **2026-12-29 21:00** |
| UTC | **2026-12-29 20:00 UTC** |
| WAT (West Africa Time = UTC+1) | **2026-12-29 21:00 WAT** (same as the published clock) |

Rules §2, verbatim:
> Submissions open on December 14, 2026 and close on December 29, 2026 at the deadline shown on the Hackathon page. The DoraHacks countdown is the official clock. Late submissions are not accepted.

Key Dates (Details tab), verbatim:
> Submissions Open: December 14, 2026
> Submission Deadline: December 29, 2026

**Cross-check (verified):** The DoraHacks API (`/api/v1/hub/hackathons/stellar-hacks-full-orbit`, read in-page 2026-12-21) gives `"timeline_end":1798574400`, which is **Tue Dec 29 20:00:00 UTC 2026**. That matches the page's 21:00 UTC+1. The API also reports `"is_extended":false`, `"mandatory_git_repo_link":true`, `"mandatory_video_link":false`, `"winner_announced":false`.

**Note:** On 2026-12-21 the page showed "8 days left for submission". The countdown is the official clock, so the guide should leave buffer before 20:00 UTC.

## Theme

> Full Orbit is the last Stellar Hacks of the year, and it is wide open. No required theme, no required tech. Take what 2026 shipped and build whatever you want with it.

> Anything on Stellar: a payments app, a DeFi tool, an agent, a game, developer tooling, or something that connects two tracks from the mixtape. If you want a starting point, the Ideas tab has directions from mild to wild.

## Submission requirements (Details tab, verbatim)

> We keep requirements light. To be eligible, your submission needs:
>
> An open-source repo. A public GitHub, GitLab or Bitbucket repository with your full source code and a clear README: what it does, who it is for, and how to run it. If something is unfinished or mocked, say so. We'd rather see an honest work-in-progress than a polished mystery.
> Something that runs on Stellar. Testnet or mainnet, your choice. Include your contract IDs or a few transaction hashes so judges can verify it.
> Clear run instructions. Judges will clone and run your project, so put your setup steps, any environment variables (no secrets) and the one command that starts your demo in a "How to run" section of your README or an AGENTS.md file. A live link works too.
>
> A demo video is optional.
>
> By submitting, you agree to the Official Rules, which cover who can enter and how winners are verified and paid.

Rules §4 "How to enter", verbatim:
> Register on DoraHacks and submit your project (a "BUIDL") before the deadline.
> Your submission must meet the Submission Requirements on the Hackathon's Details page: a public source code repository, something that runs on Stellar testnet or mainnet with contract IDs or transaction hashes, and clear run instructions or a live link. A demo video is optional.
> Only work done during the submission period is scored. Your repository as it stood at the deadline is what gets judged.
> Your submission must be your own original work, or use third-party code, assets and services you have the right to use under their licenses. It must not infringe anyone's rights, contain malware, expose secrets or private keys, or be built to break the law or harm users.
> Each project can win only one prize.

### "Only work done during the hackathon is scored" (both places)
- Details / Judging: > What actually runs counts for more than what's claimed, and only work done during the hackathon is scored.
- Rules §4: > Only work done during the submission period is scored. Your repository as it stood at the deadline is what gets judged.

**Note:** The submission period opened 2026-12-14. The repo **must be public** by submission. It is private today, so making it public is a Step-3 action for the user. Commits after the deadline don't count.

### Open-source / licence requirement
- Details: > An open-source repo. A public GitHub, GitLab or Bitbucket repository with your full source code and a clear README
- Rules §9: > You keep ownership of your project, and your public repository stays under whatever license you choose.
- Rules §4 (third-party code): > use third-party code, assets and services you have the right to use under their licenses

**Note:** No specific licence is mandated. The repo must be public, with full source. A clear OSS licence file (e.g. MIT/Apache-2.0) fits "open-source repo"; this is my recommendation, not a stated rule.

### Testnet vs mainnet
> Something that runs on Stellar. Testnet or mainnet, your choice. Include your contract IDs or a few transaction hashes so judges can verify it.

Rules §13: > You build and deploy at your own risk, and you are responsible for anything you put on mainnet.

Resources tab, verbatim: > The smart-account client kits have not completed a public audit yet. Keep demos on testnet or at small value.

## Judging (verbatim)

Details tab:
> Projects are scored out of 100 on four questions. What actually runs counts for more than what's claimed, and only work done during the hackathon is scored.
>
> Working product — 30 points. Does it build, run and do what your README says?
> Innovation — 25 points. Is this new for Stellar, or a real twist on a known idea?
> Market fit — 25 points. Who is it for, and would they actually use it?
> Code quality — 20 points. Would another developer trust it and build on it?
>
> Anything the judges can't confirm counts as not done, so be upfront about what's finished. Ties go to the higher Working product score. Any attempt to game the judging disqualifies the project.

Rules §5:
> Prizes are awarded on skill, not chance. Judges chosen by the Organizer will clone, build and run submissions, check on-chain references, and score each eligible project out of 100:
>
> Working product — 30 points
> Innovation — 25 points
> Market fit — 25 points
> Code quality — 20 points
>
> Claims the judges can't confirm count as not done. Ties go to the higher Working product score. Any attempt to manipulate the judging disqualifies the project. This includes hidden or misleading content meant to influence how a submission is evaluated, fake or borrowed on-chain evidence, and using several accounts. The judges' decisions are final. If fewer than ten eligible submissions meet the Submission Requirements, the remaining prizes are not awarded.

| Criterion | Weight | Judge's question |
|---|---|---|
| Working product | **30** | Does it build, run and do what your README says? |
| Innovation | **25** | Is this new for Stellar, or a real twist on a known idea? |
| Market fit | **25** | Who is it for, and would they actually use it? |
| Code quality | **20** | Would another developer trust it and build on it? |

The weights match on both pages. Tie-break: the higher Working product score.

**Note:** Under Rules §5, "hidden or misleading content meant to influence how a submission is evaluated" is disqualifying. Hidden judge-targeted text in the README or AGENTS.md counts.

## Prize ladder (verbatim)

Details tab:
> Prizes go to the top ten projects, paid in XLM:
>
> First Place: $3,000
> Second Place: $2,000
> Third Place: $1,250
> Fourth Place: $1,000
> Fifth Place: $750
> Sixth–Tenth Place: $400 each

Total check: 3,000 + 2,000 + 1,250 + 1,000 + 750 + 5×400 = **$10,000**, matching the pool. **There are no tracks or sponsor bounties.** It is one leaderboard (see tracks.md).

## Payment terms (Rules §6, verbatim)

> Prizes are valued in U.S. dollars and paid in XLM. The total prize pool is $10,000:
> [ladder as above]
>
> How prizes are paid:
>
> SDF funds the prizes, and the Organizer sends them as SDF's prize administrator.
> The XLM amount is the U.S. dollar prize value converted at a publicly available market rate (such as CoinGecko's) on the day the prize is sent.
> Prizes are awarded per project, not per person. A winning project's full prize goes to its payee (Section 7), and the team is responsible for sharing it. SDF and the Organizer are not responsible for disagreements between team members.
> Prizes are sent only to a Stellar account the verified payee controls. If you give an exchange deposit address, you must include the correct memo. The Organizer may send a small test payment first and ask you to confirm it. A prize sent to the address and memo you provided will not be sent again if it is lost.
> Prizes are sent as soon as possible after winners are announced and the payee has completed verification and any tax forms, usually within a few days and normally within 30 days.
> Prizes can't be transferred or exchanged, except that SDF may substitute a prize of equal or greater value if it needs to.
> XLM is a volatile digital asset. Its value may change after you receive it, and SDF and the Organizer make no promise about its value. Nothing in these Rules is investment, legal or tax advice.

## Eligibility (Rules §3, verbatim)

> You can enter on your own or as part of a team if, both when you enter and when a prize is paid:
>
> You are at least 18 years old and have reached the age of majority where you live.
> You are not a citizen of, located in, or ordinarily resident in Cuba, Iran, North Korea, Syria, any Russian-controlled region of Ukraine (including Crimea and the so-called Donetsk and Luhansk People's Republics), or any other country or region subject to comprehensive U.S. sanctions, as updated from time to time.
> You are not named on, or owned or controlled by anyone named on, the U.S. Treasury's Specially Designated Nationals and Blocked Persons List or any other sanctions or restricted-party list kept by the United States, the United Nations, the European Union or the United Kingdom.
> You do not live where receiving or holding cryptocurrency is illegal, or requires a license you don't have.
> You are not an employee of SDF, a member of the Stellar Hacks team, a judge of the Hackathon, or an immediate family or household member of any of them.
> Taking part does not break any agreement you have with an employer or anyone else.
>
> The Organizer may ask any participant for information to confirm eligibility at any time.

**⚠ Country restriction flag:** The named exclusions are Cuba, Iran, North Korea, Syria, and Russian-controlled regions of Ukraine (Crimea, so-called DNR/LNR), plus "any other country or region subject to comprehensive U.S. sanctions". There is also a crypto-legality clause: you must not live "where receiving or holding cryptocurrency is illegal, or requires a license you don't have". The user should confirm their own country against both clauses. I make no eligibility determination here.

## Winner verification (Rules §7, verbatim)

> Before any prize is paid:
>
> Notice. Potential winners are contacted through DoraHacks or the contact details in their registration. Being contacted does not guarantee a prize.
> Payee. Each winning project names one team member as its payee. Solo entrants are their own payee.
> Identity check. The payee must pass identity verification through Didit, the Hackathon's verification provider. This includes a government-issued photo ID, a live selfie matched to that ID, and screening against sanctions, politically exposed person and other watchlists, and may include device and location checks.
> Team eligibility. The payee confirms that every team member meets Section 3. The Organizer may require any team member to complete the same verification.
> Payment details and tax forms. The payee provides a Stellar address they control and any tax documentation requested, such as IRS Form W-9 for U.S. persons or Form W-8BEN for others, and signs any confirmation the Organizer reasonably asks for.
> Deadline. Steps 3 to 5 must be completed within 14 days of notice. If they aren't, or if a check fails, the prize is forfeited and may go to the next-highest-scoring eligible project or not be awarded.
>
> No prize will be paid if payment would break sanctions or other laws, if the payee or any team member is ineligible, or if verification can't be completed. A prize that can't lawfully be paid is forfeited. For legal reasons, the Organizer may not be able to explain why a check failed.

## Taxes / withholding (Rules §8, verbatim)

> Winners are solely responsible for any taxes on their prize. SDF or the Organizer may report a prize to tax authorities, or withhold tax, where the law requires. A prize's reported value is its U.S. dollar value on the day it is sent.

**Note:** Non-US payees are asked for **Form W-8BEN**.

## Publicity / IP (Rules §9, verbatim)

> You keep ownership of your project, and your public repository stays under whatever license you choose.
> By submitting, you give SDF and the Organizer a non-exclusive, worldwide, royalty-free license to show, describe and link to your submission (including its name, description, screenshots, demo video and code excerpts) to run and promote the Hackathon and the Stellar ecosystem.
> Submissions are public and are not treated as confidential. SDF and others may develop similar ideas independently.
> Where the law allows, winners' names or handles, team names and project details may be announced and used in promotion without further payment.

## Other rules worth knowing (summarised; see the source for full text)
- §1: Sponsor is SDF (Delaware nonprofit). Organizer is the Stellar Hacks team. DoraHacks is platform only.
- §10: DoraHacks Code of Conduct. Disqualification for plagiarism, misrepresentation, fraud and similar.
- §11: Didit processes ID data on the Organizer's behalf.
- §12: Rules can change; changes posted on the Hackathon page apply once posted. **Re-check the Rules tab before submitting.**
- §13: Release and liability. You deploy at your own risk and are responsible for anything you put on mainnet.
- §14: Governed by these Rules plus the SDF Terms of Service. The Rules control on conflict.
- Header line: "NO PURCHASE OR PAYMENT IS NECESSARY TO ENTER OR WIN. VOID WHERE PROHIBITED."

## Official version pins (Resources tab, verbatim) — ⚠ conflicts with the kickoff

> Build against Protocol 30. Mainnet and testnet both run Protocol 30 "Bell". Use Stellar CLI 30.0.1, Soroban Rust SDK 30.0.0 and JavaScript SDK 17.4.0 (Node 22.12 or later). Current versions are always listed at https://developers.stellar.org/docs/networks/software-versions.

**⚠ Conflict:** The kickoff and tollgate assume **Stellar CLI 28.x**, and 28.1.0 is installed locally. The event pins **CLI 30.0.1 / soroban-sdk 30.0.0 / JS SDK 17.4.0 / Node ≥22.12** on Protocol 30. The architect should pin to the event's versions, or to whatever the live software-versions page says (see sponsors/stellar-core.md). Upgrading the CLI is the user's call; the tollgate installs nothing.

## Support channels
> Stellar Hacks Telegram Group — https://t.me/+xbR70co9lYU1YmQx
> Stellar Dev Discord — https://discord.gg/stellardev
> Note: Please beware of scams via DM on both platforms. The team will never DM you first asking for keys, seed phrases, or payment.
