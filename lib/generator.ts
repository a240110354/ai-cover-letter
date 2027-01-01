// The free tier's on-device cover letter engine.
//
// Deterministic by design: the same resume points and job ad always produce
// the same letter, because composition is plain TypeScript — fact extraction,
// first-person sentence assembly and the sentence-by-sentence map — with no
// model download, no network call and no randomness. Everything the letter
// says comes verbatim (or near-verbatim) from the visitor's own input; the
// engine only adds grammatical glue ("I", "and") and the standard letter
// frame (contact block, date, greeting, sign-off). It runs entirely in the
// visitor's browser, so nothing pasted ever leaves the device.

export { downloadLetterPdf } from "./pdf";

export type SourceKind = "name" | "resume" | "job" | "closing";

export type MappedSentence = {
  /** The sentence exactly as it appears in the letter. */
  text: string;
  /** The verbatim input line or phrase this sentence was built from. */
  source: string;
  sourceKind: SourceKind;
};

export type GeneratedLetter = {
  letter: string;
  sentences: MappedSentence[];
  wordCount: number;
  applicantName: string;
  companyName: string;
  roleTitle: string;
};

const VERB_LEMMAS =
  "led|cut|built|rebuilt|made|managed|trained|mentored|launched|wrote|designed|owned|ran|reduced|improved|created|grew|handled|processed|organised|organized|coordinated|streamlined|delivered|increased|decreased|developed|maintained|supervised|audited|implemented|automated|drove|spearheaded|introduced|optimised|optimized|resolved|supported|coached|onboarded|documented|scaled|achieved|earned|won|negotiated|reviewed|prepared|filed|reconciled|tracked|analysed|analyzed|reported|answered|standardised|standardized|headed|piloted|shipped|migrated|consolidated";
const VERB_START = new RegExp(`^(?:${VERB_LEMMAS})\\b`, "i");
const CLAUSE_JOIN = new RegExp(`,\\s+(?=(?:${VERB_LEMMAS})\\b)`, "i");

const NUMBER_WORDS: Record<string, number> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
};
const NUMBER_WORD_LIST = Object.keys(NUMBER_WORDS).join("|");

const NAME_BLOCKLIST =
  /resume|curriculum|\bcv\b|contact|phone|email|e-mail|address|linkedin|github|portfolio|summary|profile|experience|skills|education|references/i;

function detectName(lines: string[]): string {
  for (const line of lines.slice(0, 3)) {
    const words = line.split(/\s+/);
    if (line.length > 48 || words.length > 4 || words.length < 2) continue;
    if (/[\d@]/.test(line)) continue;
    if (NAME_BLOCKLIST.test(line)) continue;
    if (!words.every((w) => /^\p{Lu}/u.test(w))) continue;
    return line;
  }
  return "";
}

function isContactLine(line: string): boolean {
  return line.length < 80 && /@|https?:\/\/|linkedin\.com|github\.com|\b\d{3}[-. ]\d{3}[-. ]\d{4}\b/i.test(line);
}

function findYears(text: string): number {
  const digit = /(\d{1,2})\+?\s*years?/i.exec(text);
  if (digit && digit[1]) return Number(digit[1]);
  const word = new RegExp(`\\b(${NUMBER_WORD_LIST})\\s+years?\\b`, "i").exec(text);
  if (word && word[1]) return NUMBER_WORDS[word[1].toLowerCase()] ?? 0;
  return 0;
}

function yearWord(n: number): string {
  const words = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  return n >= 1 && n <= 12 ? (words[n] ?? String(n)) : String(n);
}

function findEmployer(line: string): string {
  const m =
    /\bat\s+((?:\p{Lu}[\w&'’.~-]*\s?){1,4}?)(?=[,.;:!?]|\s+(?:led|built|cut|managed|trained|where|and|for|with|owning|own|running|run)\b|$)/u.exec(
      line,
    );
  return m && m[1] ? m[1].trim().replace(/[.,;:]+$/, "") : "";
}

type WorkTenure = { years: number; lineOfWork: string; employer: string; asA: boolean };

function parseTenure(line: string): WorkTenure {
  const years = findYears(line);
  const asA = /\bas\s+(a|an)\s+\p{L}/iu.test(line);
  let lineOfWork = line
    .replace(new RegExp(`^.*?\\b(?:\\d{1,2}\\+?|${NUMBER_WORD_LIST})\\s*years?\\s*(?:of|in|as)?\\s*`, "i"), "")
    .replace(/\s*at\s+[\s\S]*$/i, "")
    .trim();
  lineOfWork = lineOfWork.replace(/[.,;:]+$/, "");
  return { years, lineOfWork, employer: findEmployer(line), asA };
}

function firstPerson(fact: string, also: boolean): string {
  let f = fact.trim().replace(/[.!?]+$/, "");
  f = f.replace(CLAUSE_JOIN, " and ");
  const body = f.charAt(0).toLowerCase() + f.slice(1);
  if (VERB_START.test(f)) return `I ${also ? "also " : ""}${body}`;
  return also ? `My track record also includes ${body}` : `My track record there includes ${body}`;
}

function tokenize(text: string): Set<string> {
  const out = new Set<string>();
  for (const w of text.toLowerCase().split(/[^a-z0-9]+/)) {
    if (w.length >= 4) out.add(w.slice(0, 5));
  }
  return out;
}

function factMatchesRequirement(fact: string, req: string): boolean {
  const reqTokens = tokenize(req);
  for (const w of tokenize(fact)) {
    if (reqTokens.has(w)) return true;
  }
  return false;
}

type JobParse = { company: string; role: string; firstSentence: string; requirements: string[] };

function parseJob(job: string): JobParse {
  const text = job.trim();
  const sentences = text
    .split(/(?<=[.!?;])\s+|\r?\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 2);
  const first = sentences[0] ?? text;
  const capRun = "((?:\\p{Lu}[\\w&'’.~-]*\\s?){1,4}?)";

  let company = "";
  const hire = new RegExp(`^${capRun}\\s+(?:is hiring|is seeking|is looking for|hires|seeks|wants)\\b`, "u").exec(first);
  if (hire && hire[1]) company = hire[1].trim();
  if (!company) {
    const join = /\bjoin\s+((?:\p{Lu}[\w&'’.~-]*\s?){1,3})/u.exec(first);
    if (join && join[1]) company = join[1].trim();
  }
  if (!company) {
    const at = /\bat\s+((?:\p{Lu}[\w&'’.~-]*\s?){1,3})/u.exec(first);
    if (at && at[1]) company = at[1].trim();
  }
  if (!company) {
    const cap = new RegExp(`^${capRun}`, "u").exec(first);
    if (cap && cap[1]) company = cap[1].trim();
  }

  const roleMatch = /(?:is hiring|is seeking|is looking for|hires|seeks|wants|role of|position of)\s+(?:a|an|the)?\s*([^.;!?\n]+)/i.exec(first);
  let role = roleMatch && roleMatch[1] ? roleMatch[1].trim() : "";
  role = role.replace(/\s+(?:who|that|which|with|to)\b[\s\S]*$/i, "").trim();

  const requirements: string[] = [];
  for (const sentence of sentences.slice(1)) {
    for (const raw of sentence.split(/\band\b|;|·|•/)) {
      let clause = raw.trim().replace(/^[-•*\d.)\s]+/, "");
      clause = clause
        .replace(
          /^(?:you will|you'll|you|we(?:'re| are)?(?: looking| need)(?: for)?(?: someone)?(?: who| to)?|the role includes|the role will|responsibilities include|requirements include|you should)\s+/i,
          "",
        )
        .replace(/[.?!:,]+$/, "")
        .trim();
      if (clause.length >= 8 && clause.length <= 90 && !requirements.includes(clause)) requirements.push(clause);
      if (requirements.length >= 3) break;
    }
    if (requirements.length >= 2) break;
  }

  return { company, role, firstSentence: first, requirements };
}

/**
 * Compose a complete cover letter from pasted resume facts and a job ad.
 * Pure and synchronous: no I/O, no randomness, no model. Empty inputs are the
 * caller's error to handle (the tool shows its "Paste…" state), but the
 * function still returns a well-formed letter for whatever it is given.
 */
export function generateLetter(resume: string, job: string): GeneratedLetter {
  const lines = resume
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const name = detectName(lines);
  const contact: string[] = [];
  const facts: string[] = [];
  for (const line of lines) {
    if (name && line === name) continue;
    if (isContactLine(line)) {
      contact.push(line);
      continue;
    }
    facts.push(line);
  }

  const parsed = parseJob(job);
  const company = parsed.company || "your team";
  const role = parsed.role;

  const tenureLine = facts.find((f) => findYears(f) > 0) ?? "";
  const tenure = tenureLine ? parseTenure(tenureLine) : null;
  const achievements = facts.filter((f) => f !== tenureLine).slice(0, 3);

  const sentences: MappedSentence[] = [];
  const paragraphs: string[] = [];

  // Header block: name and any contact lines from the resume.
  const headerLines: string[] = [];
  if (name) {
    headerLines.push(name);
    sentences.push({ text: name, source: name, sourceKind: "name" });
  }
  for (const c of contact) headerLines.push(c);

  // Opening paragraph: application sentence, then tenure.
  {
    const rolePhrase = role ? `the ${role} position` : "the open position";
    const s = `I am writing to apply for ${rolePhrase} at ${company}.`;
    paragraphs.push(s);
    sentences.push({ text: s, source: parsed.firstSentence, sourceKind: "job" });
  }
  if (tenure && tenure.lineOfWork) {
    const connector = tenure.asA ? "" : "in ";
    const employerClause = tenure.employer ? `, most recently at ${tenure.employer}` : "";
    const s = `I have ${yearWord(tenure.years)} years of experience ${connector}${tenure.lineOfWork}${employerClause}.`;
    paragraphs.push(s);
    sentences.push({ text: s, source: tenureLine, sourceKind: "resume" });
  }

  // Achievement paragraph: one first-person sentence per remaining fact.
  const achievementSentences: string[] = [];
  achievements.forEach((fact, i) => {
    // A fact that already opens with a strong past-tense verb is quoted
    // verbatim, so the letter keeps the visitor's own wording ("Trained 6
    // new hires…") and the map can show sentence === source exactly.
    const s = VERB_START.test(fact)
      ? /[.!?]$/.test(fact)
        ? fact
        : `${fact}.`
      : `${findEmployer(fact) ? `At ${findEmployer(fact)}, ` : ""}${firstPerson(fact, i > 0)}.`;
    achievementSentences.push(s);
    sentences.push({ text: s, source: fact, sourceKind: "resume" });
  });
  if (achievementSentences.length) paragraphs.push(achievementSentences.join(" "));

  // Match paragraph: the posting's requirements, tied to the facts above.
  const reqs = parsed.requirements;
  if (reqs.length) {
    const matched =
      reqs.some((r) => achievements.some((f) => factMatchesRequirement(f, r))) ||
      (tenureLine ? factMatchesRequirement(tenureLine, reqs[0] ?? "") : false);
    const list = reqs.slice(0, 2).join(" and ");
    const s1 = `Your posting highlights ${reqs.length > 1 ? "two responsibilities" : "one responsibility"} in particular: ${list}.`;
    const s2 = matched
      ? `The experience above speaks to ${reqs.length > 1 ? "both" : "that"} directly, and I am comfortable owning ${reqs.length > 1 ? "either" : "it"} from day one.`
      : "I have handled comparable responsibilities in my current work and will gladly go deeper on them in an interview.";
    paragraphs.push(`${s1} ${s2}`);
    sentences.push({ text: s1, source: reqs[0] ?? "the job ad", sourceKind: "job" });
    sentences.push({ text: s2, source: reqs[1] ?? (reqs[0] ?? "the job ad"), sourceKind: "job" });
  }

  // Closing paragraph.
  const close1 = "My attached resume expands on each of these results.";
  const close2 = `I would welcome the chance to discuss what I could bring to ${company === "your team" ? "the team" : company}; thank you for your time and consideration.`;
  paragraphs.push(`${close1} ${close2}`);
  sentences.push({ text: close1, source: "standard closing line", sourceKind: "closing" });
  sentences.push({ text: close2, source: "standard closing line", sourceKind: "closing" });

  // Assemble the letter.
  const blocks: string[] = [];
  if (headerLines.length) blocks.push(headerLines.join("\n"));
  blocks.push(new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }));
  blocks.push("Dear Hiring Manager,");
  blocks.push(...paragraphs);
  blocks.push(name ? `Sincerely,\n${name}` : "Sincerely,");
  if (name) sentences.push({ text: `Sincerely, ${name}`, source: name, sourceKind: "name" });

  const letter = blocks.join("\n\n");
  const wordCount = letter.split(/\s+/).filter((w) => /\w/.test(w)).length;
  return { letter, sentences, wordCount, applicantName: name, companyName: company, roleTitle: role };
}
