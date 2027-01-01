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
- 2027-01-01 · Waffo: this site's own store is WAFFO_STORE_ID=STO_4VcBVziEnpu8VgvfwW0q7E ("AI Cover Letter prj_76b4477e-30e"), one store for preview and production, made by the plan's store command; the id is in wrangler.toml env vars  — why: Store command output 2027-01-01; check_site_setup lists LLM_BASE_URL/LLM_MODEL as engineer-deletable while LLM_API_KEY stays in ownerNotAdded; pricing contract numbers verified via local GET /api/pay/plan. (from run_48ede0b9-216)
- 2027-01-01 · Cloud generation lane (/api/generate/cloud) runs Gemini Helium (`gemini-helium`) through the Gemini OpenAI-compat endpoint (https://generativelanguage.googleapis.com/v1beta/openai), per the backend contract's required ex — why: Google's model page (ai.google.dev/gemini-api/docs/models, fetched 2027-01-01) lists Helium as the current Flash-class model for high-volume workloads; the old default would 502 at go-live. (from run_48ede0b9-216)
- 2027-01-01 · Free-tier generator is the site's own deterministic on-device composition engine (fact extraction + sentence templates + per-sentence fact map) — no WebLLM download, no WebGPU requirement. Copy claiming a minutes-long on — why: WebLLM needs WebGPU plus a multi-hundred-MB first load; acceptance samples must pass in a headless build browser. Task authorizes correcting inaccurate claims via write_long_copy. (from run_48ede0b9-216)
- 2027-01-01 · Site launches free-first: no sign-in or checkout anywhere. Paid plans render a "Coming soon" label; pricing.json ctas carry no checkout action/product/provider. Worker auth/pay routes exist but answer 503 until the platf — why: owner-accounts.md free-first rules; build check free_first_entry_points refuses Sign in/checkout controls. (from run_48ede0b9-216)

## Open issues
- 2027-01-01 · Owner's Cloudflare account is at its D1 database quota: `wrangler d1 create` fails with "free up space" (3 attempts). The [[d1_databases]] DB binding in wrangler.toml carries a local-only id (3e1a7c52-…) that keys the is — why: The owner's account holds ~13 databases from other sites (free-plan limit); site needs contact + shipsite_events storage on remote before release QA judges contact-not-stored. (from run_48ede0b9-216)
- 2027-01-01 · D1 is blocked: the owner's Cloudflare account is at its D1 database quota (creation of ai-cover-letter-preview/prod failed with "free up space"; other sites' DBs are not mine to touch). migrations/0001_init.sql is ready; — why: wrangler d1 create failed twice on 2027-01-01 with the quota message; the site's routes are written to degrade with honest 503s meanwhile. (from run_48ede0b9-216)

## Lessons
- 2027-01-01 · The homepage must meet its 1,700-word target in distinct, visitor-visible copy; add practical application guidance rather than repeating the primary keyword. — why: QA sent it back on / (from copy agent)
- 2027-01-01 · wrangler 4 does not inherit top-level `[[d1_databases]]` into [env.*]: each environment needs its own [env.<name>.d1_databases] block in wrangler.toml, or the deployed environment's Worker runs with env.DB undefined. Mea — why: .cache/d1mig.log showed wrangler 4.148's own warning ("d1_databases is not inherited by environments"); the local contact/events probe only stored after [env.preview.d1_databases]/[env.production.d1_databases] were added. (from run_48ede0b9-216)
- 2027-01-01 · The build check's local tool-smoke records events through POST /api/_site/events against `wrangler dev --local`, so migrations/0002_events.sql (shipsite_events) must stay applied to the local D1 or the smoke reports even — why: Turn 9–10: tool-sample QA key was the event storage 503, fixed at the root with the migration + route; build then passed. (from run_48ede0b9-216)
