// Every word a tool says to the visitor — labels, hints, states, errors,
// aria-labels — comes from here by key, never as a literal inside a component.
// Pages pass uiStringsFor(language) into client tools as props; a client
// component never imports lib/site-config.

export type UiStrings = {
  legend: string;
  resumeLabel: string;
  resumeHint: string;
  resumePlaceholder: string;
  jobLabel: string;
  jobHint: string;
  jobPlaceholder: string;
  writeAction: string;
  workingLabel: string;
  errorEmpty: string;
  modelLoading: string;
  modelFailed: string;
  refinedLabel: string;
  editKept: string;
  resultTitle: string;
  wordCountUnit: string;
  editNote: string;
  copyAction: string;
  copiedLabel: string;
  copyFailed: string;
  pdfAction: string;
  pdfDone: string;
  pdfFailed: string;
  mapTitle: string;
  mapIntro: string;
  mapFromName: string;
  mapFromResume: string;
  mapFromJob: string;
  mapStandardClose: string;
  mapCite: string;
  loadExample: string;
  undoExample: string;
  exampleLoaded: string;
  inputRestored: string;
  resultNote: string;
  contactEmailLabel: string;
  contactEmailPlaceholder: string;
  contactMessageLabel: string;
  contactMessagePlaceholder: string;
  contactSubmitLabel: string;
  contactSending: string;
  contactOk: string;
  contactFailed: string;
  contactStorageDown: string;
  sampleChip: string;
  exampleTry: string;
  periodMonth: string;
  periodYear: string;
  periodLabel: string;
  comingSoon: string;
  soonNote: string;
  plansComingNote: string;
  freeAction: string;
};

export function uiStringsFor(_language: string): UiStrings {
  // The site publishes in English; the shape stays so a second language can be
  // added without touching any component.
  return {
    legend: "Write a cover letter",
    resumeLabel: "Paste your resume points",
    resumeHint: "Your name line, your title, your strongest facts — bullets are fine.",
    resumePlaceholder: "Paste your resume text or bullet points",
    jobLabel: "Paste the job description",
    jobHint: "The whole ad or just the requirements — the draft borrows its words.",
    jobPlaceholder: "Paste the job ad or its requirements",
    writeAction: "Write my cover letter",
    workingLabel: "Writing your draft…",
    errorEmpty: "Paste your resume points and the job description — the draft writes itself from your facts, so both boxes need text.",
    modelLoading: "One-time setup: loading the on-device writing model to refine your draft…",
    modelFailed: "The on-device writing model could not load (no WebGPU, or its download was blocked). Your draft below is complete — the site's built-in writer wrote it, and every sentence is still mapped to your resume.",
    refinedLabel: "Refined by the on-device model — every sentence still shows the resume fact it came from.",
    editKept: "You started editing, so the on-device refinement stopped there. Your text stays as you wrote it.",
    resultTitle: "Your cover letter",
    wordCountUnit: "words",
    editNote: "Edit the draft right here; every change stays on your device.",
    copyAction: "Copy letter",
    copiedLabel: "Copied to your clipboard.",
    copyFailed: "Your browser blocked copying — select the letter text and copy it by hand.",
    pdfAction: "Download PDF",
    pdfDone: "PDF downloaded.",
    pdfFailed: "The PDF could not be built — the letter is still here; try the download again.",
    mapTitle: "Where each sentence came from",
    mapIntro: "Every line of the draft, checked against what you gave it.",
    mapFromName: "From your name line",
    mapFromResume: "Resume fact",
    mapFromJob: "From the job description",
    mapStandardClose: "Standard close — no source fact",
    mapCite: "Source",
    loadExample: "Try the worked example",
    undoExample: "Undo — restore what you had",
    exampleLoaded: "The worked example is loaded above; press Write my cover letter to run it.",
    inputRestored: "Your previous inputs are back.",
    resultNote:
      "Written on your device from your resume and the job description — nothing was uploaded.",
    contactEmailLabel: "Your email",
    contactEmailPlaceholder: "you@example.com",
    contactMessageLabel: "Your message",
    contactMessagePlaceholder: "What you need, and what you already tried.",
    contactSubmitLabel: "Send the message",
    contactSending: "Sending…",
    contactOk: "Thank you — your message reached the site's owner. Expect a reply within a few business days.",
    contactFailed: "That did not send — check your connection and try again. Nothing was delivered.",
    contactStorageDown: "Your message could not be stored yet — the site's message storage is not connected, so nothing was delivered. Please try again later.",
    sampleChip: "Sample",
    exampleTry: "Load this example into the generator",
    periodMonth: "Monthly",
    periodYear: "Yearly",
    periodLabel: "Billing period",
    comingSoon: "Coming soon",
    soonNote: "This plan is described here so you can compare it, but it is not on sale yet. When it goes on sale, buying happens right here in one step.",
    plansComingNote: "The free generator is live today. The paid plans below are not on sale yet — their cards say so instead of offering a checkout.",
    freeAction: "Use the free generator",
  };
}
