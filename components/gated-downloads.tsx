"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Download, FileText, X, ShieldCheck } from "lucide-react";

type Doc = {
  id: string;
  slug: string;
  title: string;
  description: string;
  file_size: number;
};

type Props = {
  showCatalogue?: boolean;
  listenForOpen?: boolean;
};

export function GatedDownloads({ showCatalogue = true, listenForOpen = true }: Props) {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [selected, setSelected] = useState<Doc | null>(null);
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isClosing, setIsClosing] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetch("/api/download-catalogue/", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("Catalogue unavailable");
        return response.json();
      })
      .then((result: { documents?: Doc[] }) => setDocs(result.documents ?? []))
      .catch(() => setDocs([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!listenForOpen) return;

    function openRequest(event?: Event) {
      const detail = (event as CustomEvent<{ documentId?: string; slug?: string }> | undefined)?.detail;
      const requestedId = detail?.documentId ?? detail?.slug;

      const requestedDocument = requestedId
        ? docs.find((doc) => doc.id === requestedId || doc.slug === requestedId)
        : undefined;

      const fallbackDocument = requestedId
        ? undefined
        : docs.find((doc) => /current-resume|resume|cv/i.test(`${doc.slug} ${doc.title}`));

      const document = requestedDocument ?? fallbackDocument;

      if (!document) {
        setMessage(
          requestedId
            ? "That document could not be found. Please open the document library and try again."
            : "The document catalogue is not available. Please try again shortly."
        );
        setError(true);
        return;
      }

      setIsClosing(false);
      setSuccess(false);
      setSelected(document);
      setEmail("");
      setConsent(false);
      setWebsite("");
      setMessage("");
      setError(false);
    }

    const handleDocumentLink = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;

      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname.replace(/\/+$/, "") !== "/downloads") return;

      const documentId = url.searchParams.get("document");
      if (!documentId) return;

      event.preventDefault();
      event.stopPropagation();
      openRequest(new CustomEvent("portfolio:open-download", {
        detail: { documentId },
      }));
    };

    window.addEventListener("portfolio:open-download", openRequest);
    document.addEventListener("click", handleDocumentLink, true);

    return () => {
      window.removeEventListener("portfolio:open-download", openRequest);
      document.removeEventListener("click", handleDocumentLink, true);
    };
  }, [docs, listenForOpen]);

  const closeModal = useCallback(() => {
    if (busy || isClosing) return;

    setIsClosing(true);

    window.setTimeout(() => {
      setSelected(null);
      setIsClosing(false);
      setMessage("");
      setError(false);
    }, 190);
  }, [busy, isClosing]);

  useEffect(() => {
    if (!selected) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") closeModal();
    }

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [selected, closeModal]);

  useEffect(() => {
    if (!success || !selected) return;

    const timer = window.setTimeout(() => closeModal(), 2400);
    return () => window.clearTimeout(timer);
  }, [success, selected, closeModal]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;

    setBusy(true);
    setMessage("");
    setError(false);

    try {
      const response = await fetch("/api/download-requests/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          documentId: selected.id,
          consent,
          website,
        }),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not send your document.");

      setMessage("");
      setError(false);
      setSuccess(true);
      setEmail("");
      setConsent(false);
    } catch (err) {
      setSuccess(false);
      setError(true);
      setMessage(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {showCatalogue && (
        <section id="gated-documents" className="mt-12 scroll-mt-28">
          <div className="mb-7 max-w-2xl">
            <p className="eyebrow">Professional resources</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-ink sm:text-3xl">
              Request a professional document
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted">
              Select a document to receive a secure download link directly in your email.
            </p>
          </div>

          {loading ? (
            <p className="text-sm text-muted">Loading available documents...</p>
          ) : docs.length === 0 ? (
            <p className="rounded-2xl border border-line p-6 text-sm text-muted">
              The secure document catalogue is currently unavailable.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {docs.map((doc) => (
                <article key={doc.id} className="flex min-h-64 flex-col rounded-3xl border border-line bg-paper p-6 shadow-card transition hover:border-brand/40 hover:shadow-glow">
                  <span className="grid size-12 place-items-center rounded-2xl bg-brand/10 text-brand">
                    <FileText size={23} />
                  </span>
                  <h3 className="mt-6 text-lg font-semibold text-ink">{doc.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-6 text-muted">{doc.description}</p>
                  <button type="button" onClick={() => window.dispatchEvent(new CustomEvent("portfolio:open-download", { detail: { documentId: doc.id } }))}
                    className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-white transition hover:opacity-90">
                    Request document <Download size={16} />
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {selected && (
        <div
          className={`download-modal-backdrop fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/75 p-3 backdrop-blur-md sm:p-6${isClosing ? " is-closing" : ""}`}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <section role="dialog" aria-modal="true" aria-labelledby="document-request-title"
            className={`download-modal-panel relative my-auto w-full rounded-3xl border border-line bg-paper p-5 shadow-2xl sm:p-6${isClosing ? " is-closing" : ""}`}
            style={{ width: "min(100%, 440px)", maxWidth: "440px" }}>

            <button type="button" onClick={closeModal} disabled={busy}
              aria-label="Close document request"
              className="absolute right-4 top-4 grid size-10 place-items-center rounded-full border border-line bg-paper text-muted transition hover:border-brand/40 hover:bg-brand/5 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-50 sm:right-6 sm:top-6">
              <X size={19} />
            </button>

                        {success ? (
              <div className="py-6 text-center">
                <div className="download-success-icon mx-auto grid size-20 place-items-center rounded-full bg-brand/10 text-brand">
                  <span className="text-4xl font-semibold" aria-hidden="true">✓</span>
                </div>

                <p className="eyebrow mt-6">Request completed</p>

                <h2 id="document-request-title" className="mt-3 text-2xl font-semibold tracking-tight text-ink">
                  Check your inbox
                </h2>

                <p className="mx-auto mt-3 max-w-xs text-sm leading-6 text-muted">
                  Your secure download link for <strong className="text-ink">{selected.title}</strong> has been sent to your email address.
                </p>

                <div className="mt-6 rounded-2xl border border-brand/20 bg-brand/5 p-4 text-left">
                  <div className="flex items-start gap-3">
                    <ShieldCheck size={19} className="mt-0.5 shrink-0 text-brand" />
                    <div>
                      <p className="text-sm font-semibold text-ink">Your document is ready</p>
                      <p className="mt-1 text-xs leading-5 text-muted">
                        Your private link expires after seven days.
                      </p>
                    </div>
                  </div>
                </div>

                <button type="button" onClick={closeModal}
                  className="mt-7 min-h-12 w-full rounded-full bg-brand px-5 text-sm font-semibold text-white transition hover:opacity-90">
                  Return to portfolio
                </button>

                <p className="mt-4 text-xs text-muted">This window will close automatically.</p>
              </div>
            ) : (
              <>
                <span className="grid size-11 place-items-center rounded-xl bg-brand/10 text-brand">
                  <FileText size={21} />
                </span>

                <p className="eyebrow mt-4">Secure document delivery</p>

                <h2 id="document-request-title" className="mt-2 pr-8 text-2xl font-semibold tracking-tight text-ink">
                  Request {selected.title}
                </h2>

                <p className="mt-2 text-sm leading-6 text-muted">
                  Enter your email address to receive a private download link.
                </p>

                {docs.length > 1 && (
                  <label className="mt-5 block text-sm font-semibold text-ink">
                    Choose a different document
                    <select
                      value={selected.id}
                      disabled={busy}
                      onChange={(event) => {
                        const nextDocument = docs.find((doc) => doc.id === event.target.value);
                        if (!nextDocument) return;
                        setSelected(nextDocument);
                        setSuccess(false);
                        setEmail("");
                        setConsent(false);
                        setMessage("");
                        setError(false);
                      }}
                      className="mt-2 h-11 w-full rounded-xl border border-line bg-white px-3 text-sm font-medium text-ink outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15 disabled:opacity-60"
                    >
                      {docs.map((doc) => (
                        <option key={doc.id} value={doc.id}>{doc.title}</option>
                      ))}
                    </select>
                  </label>
                )}

                <div className="mt-5 rounded-2xl border border-brand/20 bg-gradient-to-br from-brand/10 to-transparent p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand">
                    Selected document
                  </p>
                  <p className="mt-1.5 break-words text-sm font-semibold text-ink">{selected.title}</p>
                  <p className="mt-1 text-xs leading-5 text-muted">{selected.description}</p>
                </div>

                <form onSubmit={submit} className="mt-5 space-y-4">
                  <label className="block text-sm font-semibold text-ink">
                    Email address
                    <input type="email" required maxLength={254} autoComplete="email" autoFocus
                      value={email} onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@example.com"
                      className="mt-2 h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-sm font-medium text-slate-950 caret-slate-950 outline-none transition placeholder:font-normal placeholder:text-slate-500 focus:border-brand focus:ring-4 focus:ring-brand/10" />
                  </label>

                  <label className="flex items-start gap-3 text-xs leading-5 text-muted">
                    <input type="checkbox" required checked={consent}
                      onChange={(event) => setConsent(event.target.checked)}
                      className="mt-1 size-4 shrink-0 accent-brand" />
                    <span>
                      I agree that my email address and requested document may be processed
                      to deliver the file and maintain download records. My information will
                      not be added to a marketing list through this request.
                    </span>
                  </label>

                  <div className="hidden" aria-hidden="true">
                    <label>Website
                      <input name="website" value={website}
                        onChange={(event) => setWebsite(event.target.value)}
                        tabIndex={-1} autoComplete="off" />
                    </label>
                  </div>

                  {message && error && (
                    <div role="alert" aria-live="polite"
                      className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-5 text-red-700">
                      {message}
                    </div>
                  )}

                  <button type="submit" disabled={busy || !consent || !email.trim()}
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-white shadow-lg shadow-brand/15 transition hover:-translate-y-0.5 hover:opacity-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0">
                    {busy ? "Sending request..." : "Send secure download link"}
                    {!busy && <Download size={17} />}
                  </button>

                  <div className="flex items-center justify-center gap-2 text-center text-xs text-muted">
                    <ShieldCheck size={14} className="shrink-0 text-brand" />
                    Private email link · Expires after seven days
                  </div>
                </form>
              </>
            )}
          </section>
        </div>
      )}
    </>
  );
}
