"use client";

// The site's one tool: the free on-device cover letter generator.
//
// Contract: the root carries data-capability="cover-letter-generator"
// data-operation="tool-spec" and a data-state of idle | working | success |
// result | error; every visitor input carries data-tool-input={spec input id};
// the primary action is .capability-actions button.primary; the result renders
// inside ONE element with data-tool-output. The engine (lib/generator.ts) runs
// in this browser — nothing pasted here ever leaves the device.

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { downloadLetterPdf, generateLetter } from "@/lib/generator";
import { SentenceMap } from "@/components/native/SentenceMap";
import type { UiStrings } from "@/lib/ui-strings";

type ToolState = "idle" | "working" | "success" | "result" | "error";

type Generated = ReturnType<typeof generateLetter>;

type SavedWork = { resume: string; job: string; result: Generated | null; letterDraft: string } | null;

/** The opening example: the first acceptance sample, so the tool runs on the first click. */
export const OPENING_RESUME = "Priya Shah\n5 years quality control at Alpine Foods\nLed ISO 27001 audit, cut defect rate 31%";
export const OPENING_JOB =
  "Northwind Logistics is hiring a Quality Assurance Specialist. You will run supplier audits and own the defect dashboard.";

// The free lane's on-device polish: an open model that runs in this browser
// (WebLLM) rewrites the built-in draft's sentences into fuller prose. Facts
// must survive: a rewrite that loses a name, number or company from its source
// sentence is discarded and the original sentence stays. One engine for the
// whole session; a failed load is remembered so later letters don't retry it.
type OnDeviceEngine = Awaited<ReturnType<(typeof import("@mlc-ai/web-llm"))["CreateMLCEngine"]>>;
let enginePromise: Promise<OnDeviceEngine> | null = null;
let engineFailed = false;
const REWRITE_SYSTEM =
  "You rewrite one sentence of a professional cover letter into one or two natural sentences. Keep every name, company, number and fact exactly as given. Plain professional English. Output only the rewritten text.";

function factsOf(sentence: string): string[] {
  return sentence.match(/[A-Z][A-Za-z.&'-]+|\d+(?:[.,]\d+)?%?/g) ?? [];
}

function keepsFacts(source: string, rewrite: string): boolean {
  const hay = rewrite.toLowerCase();
  return factsOf(source).every((fact) => hay.includes(fact.toLowerCase().replace(/[.,]$/, "")));
}

export function CoverLetterTool({ strings }: { strings: UiStrings }) {
  const [resume, setResume] = useState(OPENING_RESUME);
  const [job, setJob] = useState(OPENING_JOB);
  const [state, setState] = useState<ToolState>("idle");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [result, setResult] = useState<Generated | null>(null);
  const [letterDraft, setLetterDraft] = useState("");
  const [saved, setSaved] = useState<SavedWork>(null);

  const liveInputs = useRef({ resume, job });
  liveInputs.current = { resume, job };

  const resumeRef = useRef<HTMLTextAreaElement | null>(null);
  const jobRef = useRef<HTMLTextAreaElement | null>(null);

  const timer = useRef<number | null>(null);
  const userEdited = useRef(false);
  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
  }, []);

  // The worked-example ledger below the fold loads its exact inputs here.
  useEffect(() => {
    const loadExample = (event: Event) => {
      const detail = (event as CustomEvent<{ resume: string; job: string }>).detail;
      if (!detail || !detail.resume || !detail.job) return;
      setSaved((current) => current ?? { ...liveInputs.current, result, letterDraft });
      setResume(detail.resume);
      setJob(detail.job);
      setState("idle");
      setError("");
      setNote(strings.exampleLoaded);
    };
    window.addEventListener("shipsite:load-example", loadExample);
    return () => window.removeEventListener("shipsite:load-example", loadExample);
  }, [result, letterDraft, strings.exampleLoaded]);

  function undoExample() {
    if (!saved) return;
    setResume(saved.resume);
    setJob(saved.job);
    setResult(saved.result);
    setLetterDraft(saved.letterDraft);
    setState(saved.result ? "result" : "idle");
    setError("");
    setNote(strings.inputRestored);
    setSaved(null);
    userEdited.current = false;
  }

  function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "working") return;
    const resumeValue = resume.trim();
    const jobValue = job.trim();
    if (!resumeValue || !jobValue) {
      // Not ready: keep everything, say what is missing, put the caret in the
      // first empty box.
      setState("error");
      setError(strings.errorEmpty);
      setNote("");
      (resumeValue ? jobRef : resumeRef).current?.focus();
      return;
    }
    setState("working");
    setError("");
    setNote("");
    userEdited.current = false;
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const generated = generateLetter(resumeValue, jobValue);
      setResult(generated);
      setLetterDraft(generated.letter);
      setState("result");
      // The letter is complete and mapped now; the on-device model only
      // refines its prose from here.
      void refine(generated, resumeValue, jobValue);
    }, 120);
  }

  // The on-device pass (WebLLM): runs after the built-in draft is already on
  // screen, sentence by sentence, with visible progress. Load failures are
  // caught separately from processing failures; either way the mapped draft
  // stays complete and the visitor's own edits are never overwritten.
  async function refine(generated: Generated, resumeValue: string, jobValue: string) {
    if (engineFailed || userEdited.current) return;
    setNote(strings.modelLoading);
    const started = Date.now();
    try {
      if (!enginePromise) {
        enginePromise = import("@mlc-ai/web-llm").then((webllm) =>
          webllm.CreateMLCEngine("Qwen2.5-0.5B-Instruct-q4f16_1-MLC", {
            initProgressCallback: (report) => {
              if (Date.now() - started > 400) {
                const progress = (report.text ?? "").trim();
                setNote(progress ? `${strings.modelLoading} ${progress}` : strings.modelLoading);
              }
            },
          }),
        );
      }
      const engine = await Promise.race([
        enginePromise,
        new Promise<never>((_, reject) => window.setTimeout(() => reject(new Error("model_load_timeout")), 150000)),
      ]);
      let letter = generated.letter;
      const sentences = [...generated.sentences];
      for (let index = 0; index < sentences.length; index += 1) {
        if (userEdited.current) {
          setNote(strings.editKept);
          return;
        }
        const source = sentences[index].text;
        const completion = await Promise.race([
          engine.chat.completions.create({
            messages: [
              { role: "system", content: REWRITE_SYSTEM },
              {
                role: "user",
                content: `Resume facts: ${resumeValue.slice(0, 400)}\nJob posting: ${jobValue.slice(0, 300)}\nRewrite this cover-letter sentence with more natural detail, keeping every fact exactly: ${source}`,
              },
            ],
            max_tokens: 96,
            temperature: 0.4,
            stream: false,
          }),
          new Promise<never>((_, reject) => window.setTimeout(() => reject(new Error("generation_timeout")), 30000)),
        ]);
        const rewrite = (completion.choices[0]?.message?.content ?? "").trim().replace(/^["“'`]+|["”'`]+$/g, "");
        if (!rewrite || rewrite.length < 12 || !keepsFacts(source, rewrite)) continue;
        sentences[index] = { ...sentences[index], text: rewrite };
        letter = letter.replace(source, rewrite);
      }
      if (userEdited.current) {
        setNote(strings.editKept);
        return;
      }
      const wordCount = letter.trim().split(/\s+/).filter(Boolean).length;
      setResult({ ...generated, letter, sentences, wordCount });
      setLetterDraft(letter);
      setNote(strings.refinedLabel);
      await engine.resetChat();
    } catch {
      // Load failure (no WebGPU, blocked download) or a hung generation: the
      // built-in mapped draft stays on screen, complete and usable.
      engineFailed = true;
      enginePromise = null;
      setNote(strings.modelFailed);
    }
  }

  // The primary action is always pressable: with inputs missing it names them
  // and puts the caret in the first empty box (the error path), rather than
  // sitting disabled.
  return (
    <div
      className="cl-tool"
      data-capability="cover-letter-generator"
      data-operation="tool-spec"
      data-state={state}
      aria-busy={state === "working"}
    >
      <form noValidate onSubmit={generate}>
        <div className="cl-inputs">
          <div className="cl-field">
            <label className="cl-label" htmlFor="cl-resume">
              {strings.resumeLabel}
            </label>
            <p className="cl-hint" id="cl-resume-hint">
              {strings.resumeHint}
            </p>
            <textarea
              id="cl-resume"
              ref={resumeRef}
              className="cl-box"
              data-tool-input="resume"
              value={resume}
              onChange={(event) => setResume(event.target.value)}
              placeholder={strings.resumePlaceholder}
              rows={7}
              aria-describedby="cl-resume-hint"
              required
            />
          </div>
          <div className="cl-field">
            <label className="cl-label" htmlFor="cl-job">
              {strings.jobLabel}
            </label>
            <p className="cl-hint" id="cl-job-hint">
              {strings.jobHint}
            </p>
            <textarea
              id="cl-job"
              ref={jobRef}
              className="cl-box"
              data-tool-input="job"
              value={job}
              onChange={(event) => setJob(event.target.value)}
              placeholder={strings.jobPlaceholder}
              rows={7}
              aria-describedby="cl-job-hint"
              required
            />
          </div>
        </div>

        {state === "working" ? (
          <p className="cl-working" role="status">
            {strings.workingLabel}
          </p>
        ) : null}
        {state === "error" ? (
          <p className="ss-error" role="alert">
            {error}
          </p>
        ) : null}

        <div className="ss-actions capability-actions">
          <button
            type="submit"
            className="ss-primary primary"
            data-jtbd-action="generate_letter"
          >
            {strings.writeAction}
          </button>
        </div>
        {note ? (
          <p className="ss-note" role="status">
            {note}
          </p>
        ) : null}
      </form>

      {result ? (
        <div className="cl-result" data-tool-output="">
          <div className="cl-result-head">
            <h3 className="cl-result-title">{strings.resultTitle}</h3>
            <p className="cl-count">
              {result.wordCount} {strings.wordCountUnit}
            </p>
            <p className="cl-result-note">{strings.resultNote}</p>
          </div>
          <label className="cl-editnote" htmlFor="cl-letter">
            {strings.editNote}
          </label>
          <textarea
            id="cl-letter"
            className="cl-letter"
            value={letterDraft}
            onChange={(event) => {
              userEdited.current = true;
              setLetterDraft(event.target.value);
            }}
            rows={14}
            spellCheck={false}
          />
          <div className="ss-actions cl-result-actions">
            <button
              type="button"
              className="ss-secondary"
              data-jtbd-action="copy_letter"
              onClick={() => {
                void copyLetter();
              }}
            >
              {strings.copyAction}
            </button>
            <button
              type="button"
              className="ss-secondary"
              data-jtbd-action="download_letter_pdf"
              onClick={() => {
                try {
                  downloadLetterPdf(letterDraft, result.applicantName);
                  setNote(strings.pdfDone);
                } catch {
                  setNote(strings.pdfFailed);
                }
              }}
            >
              {strings.pdfAction}
            </button>
            {saved ? (
              <button type="button" className="ss-quiet" onClick={undoExample}>
                {strings.undoExample}
              </button>
            ) : null}
          </div>

          <section className="cl-mapwrap" aria-label={strings.mapTitle}>
            <h4 className="cl-map-title">{strings.mapTitle}</h4>
            <p className="cl-map-intro">{strings.mapIntro}</p>
            <SentenceMap sentences={result.sentences} strings={strings} />
          </section>
        </div>
      ) : null}
    </div>
  );

  async function copyLetter() {
    try {
      await navigator.clipboard.writeText(letterDraft);
      setNote(strings.copiedLabel);
    } catch {
      // Clipboard permission refused or the API missing: fall back to a
      // selection copy so the action still works.
      const box = document.getElementById("cl-letter") as HTMLTextAreaElement | null;
      if (box) {
        box.focus();
        box.select();
        const ok = document.execCommand("copy");
        setNote(ok ? strings.copiedLabel : strings.copyFailed);
        box.setSelectionRange(box.value.length, box.value.length);
      } else {
        setNote(strings.copyFailed);
      }
    }
  }
}
