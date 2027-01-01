"use client";

import { useState } from "react";

/**
 * Loads the worked example's exact inputs into the generator above and brings
 * it into view. The tool keeps whatever the visitor had so far, so this never
 * overwrites work.
 */
export function TryExampleButton({ label, resume, job }: { label: string; resume: string; job: string }) {
  return (
    <button
      type="button"
      className="ss-primary cl-ledger-btn"
      onClick={() => {
        window.dispatchEvent(new CustomEvent("shipsite:load-example", { detail: { resume, job } }));
        document.getElementById("cl-resume")?.scrollIntoView({ behavior: "smooth", block: "center" });
      }}
    >
      {label}
    </button>
  );
}

/**
 * A paid plan that is not on sale yet: stays placeable and honest, explains
 * itself on press, never starts a checkout.
 */
export function SoonButton({ label, note }: { label: string; note: string }) {
  const [shown, setShown] = useState(false);
  return (
    <>
      <button
        type="button"
        className="ss-secondary cl-cardbtn"
        aria-disabled="true"
        onClick={() => setShown(true)}
      >
        {label}
      </button>
      {shown ? (
        <p className="ss-note" role="status">
          {note}
        </p>
      ) : null}
    </>
  );
}
