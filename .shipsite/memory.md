# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
_(none yet)_

## Product decisions
- 2027-01-01 · Free-tier generator is the site's own deterministic on-device composition engine (fact extraction + sentence templates + per-sentence fact map) — no WebLLM download, no WebGPU requirement. Copy claiming a minutes-long on — why: WebLLM needs WebGPU plus a multi-hundred-MB first load; acceptance samples must pass in a headless build browser. Task authorizes correcting inaccurate claims via write_long_copy. (from run_48ede0b9-216)
- 2027-01-01 · Site launches free-first: no sign-in or checkout anywhere. Paid plans render a "Coming soon" label; pricing.json ctas carry no checkout action/product/provider. Worker auth/pay routes exist but answer 503 until the platf — why: owner-accounts.md free-first rules; build check free_first_entry_points refuses Sign in/checkout controls. (from run_48ede0b9-216)

## Open issues
- 2027-01-01 · D1 is blocked: the owner's Cloudflare account is at its D1 database quota (creation of ai-cover-letter-preview/prod failed with "free up space"; other sites' DBs are not mine to touch). migrations/0001_init.sql is ready; — why: wrangler d1 create failed twice on 2027-01-01 with the quota message; the site's routes are written to degrade with honest 503s meanwhile. (from run_48ede0b9-216)

## Lessons
_(none yet)_
