import { ClientOnly } from "@tanstack/react-router";
import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { CERTIFICATES, type Certificate } from "@/data/portfolio";
import { useScrollState } from "./ScrollContext";

const CertificationsCarousel3D = lazy(() => import("./CertificationsCarousel3D"));

const TRANSITION_DURATION_MS = 640;

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("experimental-webgl");
    return Boolean(gl);
  } catch {
    return false;
  }
}

function getTransitionTitleSizeClass(title: string): string {
  if (title.length <= 34) {
    return "text-[clamp(1.45rem,5.2vw,4.6rem)]";
  }
  if (title.length <= 52) {
    return "text-[clamp(1.15rem,4vw,3.6rem)]";
  }
  return "text-[clamp(0.88rem,2.7vw,2.7rem)]";
}

function VerticalHairlines() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_14%,black_86%,transparent)]"
    >
      <div className="mx-auto grid h-full w-full max-w-[1680px] grid-cols-4 sm:grid-cols-6 lg:grid-cols-10">
        {Array.from({ length: 10 }).map((_, idx) => (
          <div
            key={idx}
            className={`h-full border-l border-[color-mix(in_oklab,var(--cert-accent)_8%,transparent)] ${
              idx >= 4 && idx < 6 ? "hidden sm:block" : idx >= 6 ? "hidden lg:block" : ""
            } ${idx === 9 ? "border-r border-r-[color-mix(in_oklab,var(--cert-accent)_8%,transparent)]" : ""}`}
          />
        ))}
      </div>
    </div>
  );
}

function FallbackCertificatesGrid({
  onSelect,
}: {
  onSelect: (cert: Certificate, index: number) => void;
}) {
  return (
    <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-28 pb-16 sm:px-6 min-[900px]:pl-[152px] sm:pt-32">
      <div className="mx-auto w-full max-w-6xl">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.22em] text-[var(--cert-accent)] uppercase">
            Credentials · {CERTIFICATES.length} Certificates
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[var(--cert-fg)] sm:text-4xl">
            Certifications &amp; awards
          </h2>
          <p className="mt-2 text-sm text-[var(--cert-muted)]">
            Select any certificate to inspect the full credential.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CERTIFICATES.map((cert, index) => (
            <button
              key={cert.title}
              type="button"
              onClick={() => onSelect(cert, index)}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[color-mix(in_oklab,var(--cert-accent)_25%,transparent)] bg-[color-mix(in_oklab,var(--cert-card)_85%,transparent)] text-left transition-colors hover:border-[color-mix(in_oklab,var(--cert-accent)_50%,transparent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cert-accent)]/60"
            >
              <div className="relative aspect-[16/11] w-full shrink-0 overflow-hidden bg-[#060d20]">
                <img
                  src={cert.image}
                  alt={`${cert.title} certificate from ${cert.issuer}`}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-contain p-3"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <p className="text-[11px] font-medium tracking-[0.16em] text-[var(--cert-accent)] uppercase tabular-nums">
                    {index + 1} / {CERTIFICATES.length}
                  </p>
                  <h3 className="mt-1.5 line-clamp-2 font-display text-base font-semibold text-[var(--cert-fg)]">
                    {cert.title}
                  </h3>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3 text-xs text-[var(--cert-muted)]">
                  <span className="truncate">{cert.issuer}</span>
                  <span className="shrink-0 text-[var(--cert-muted)]">{cert.date}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Certifications() {
  const { activeSectionIndex } = useScrollState();
  const isSectionActive = activeSectionIndex === 5;
  const [activeIndex, setActiveIndex] = useState(0);
  const [displayIndex, setDisplayIndex] = useState(0);
  const [isTextFading, setIsTextFading] = useState(false);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [mounted, setMounted] = useState(false);

  const [transitionCert, setTransitionCert] = useState<{
    cert: Certificate;
    index: number;
  } | null>(null);
  const [detailCert, setDetailCert] = useState<{
    cert: Certificate;
    index: number;
  } | null>(null);

  const carouselControlsRef = useRef<{ stepBy: (delta: number) => void }>({
    stepBy: () => {},
  });
  const transitionTimerRef = useRef<number | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  const registerControls = useCallback((controls: { stepBy: (delta: number) => void }) => {
    carouselControlsRef.current = controls;
  }, []);

  useEffect(() => {
    setMounted(true);
    if (!detectWebGLSupport()) {
      setWebglFailed(true);
    }

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setPrefersReducedMotion(mq.matches);
    syncMotion();
    mq.addEventListener("change", syncMotion);
    return () => mq.removeEventListener("change", syncMotion);
  }, []);

  // Fade bottom-left text smoothly when the active certificate changes
  useEffect(() => {
    if (activeIndex === displayIndex) return;
    if (prefersReducedMotion) {
      setDisplayIndex(activeIndex);
      setIsTextFading(false);
      return;
    }

    setIsTextFading(true);
    if (fadeTimerRef.current !== null) {
      window.clearTimeout(fadeTimerRef.current);
    }
    fadeTimerRef.current = window.setTimeout(() => {
      setDisplayIndex(activeIndex);
      setIsTextFading(false);
      fadeTimerRef.current = null;
    }, 140);

    return () => {
      if (fadeTimerRef.current !== null) {
        window.clearTimeout(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }
    };
  }, [activeIndex, displayIndex, prefersReducedMotion]);

  const closeAllOverlays = useCallback(() => {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
    setTransitionCert(null);
    setDetailCert(null);
    const prevEl = restoreFocusRef.current;
    restoreFocusRef.current = null;
    if (prevEl && typeof prevEl.focus === "function") {
      window.requestAnimationFrame(() => prevEl.focus());
    }
  }, []);

  const openCertificate = useCallback(
    (cert: Certificate, index: number) => {
      if (transitionCert || detailCert) return;
      restoreFocusRef.current = document.activeElement as HTMLElement | null;

      if (prefersReducedMotion) {
        setDetailCert({ cert, index });
        return;
      }

      setTransitionCert({ cert, index });
      transitionTimerRef.current = window.setTimeout(() => {
        setTransitionCert(null);
        setDetailCert({ cert, index });
        transitionTimerRef.current = null;
      }, TRANSITION_DURATION_MS);
    },
    [detailCert, prefersReducedMotion, transitionCert],
  );

  // Escape closes detail view or cancels mid-transition, keeping exact carousel position
  useEffect(() => {
    if (!transitionCert && !detailCert) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeAllOverlays();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [closeAllOverlays, detailCert, transitionCert]);

  useEffect(() => {
    if (detailCert) {
      window.requestAnimationFrame(() => closeButtonRef.current?.focus());
    }
  }, [detailCert]);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  const showFallbackGrid = prefersReducedMotion || webglFailed;
  const activeCert = CERTIFICATES[displayIndex] ?? CERTIFICATES[0];
  const isModalOpen = Boolean(transitionCert || detailCert);

  return (
    <section
      id="certifications"
      aria-label="Certifications"
      className={`relative mt-16 w-full min-[900px]:-ml-24 min-[900px]:mt-20 min-[900px]:w-[calc(100%+6rem)] overflow-hidden bg-[var(--cert-bg)] text-[var(--cert-fg)] ${
        showFallbackGrid ? "min-h-screen" : "h-[100svh] min-h-[640px]"
      }`}
    >
      <VerticalHairlines />

      {showFallbackGrid ? (
        <FallbackCertificatesGrid onSelect={openCertificate} />
      ) : (
        <>
          {/* Section header below navbar */}
          <div className="pointer-events-none absolute inset-x-0 top-20 z-20 mx-auto flex max-w-7xl items-center justify-between px-4 sm:top-24 sm:px-6 min-[900px]:pl-[152px]">
            <div className="flex items-center gap-3">
              <span className="h-px w-6 bg-[var(--cert-accent)]/60" />
              <span className="text-[11px] font-semibold tracking-[0.22em] text-[var(--cert-accent)] uppercase sm:text-xs">
                Certifications
              </span>
            </div>
            <span className="hidden text-[11px] font-medium tracking-[0.18em] text-[var(--cert-muted)] uppercase sm:inline">
              {CERTIFICATES.length} Credentials
            </span>
          </div>

          {/* 3D Curved Ring Stage */}
          <div className="relative z-10 h-full w-full">
            {mounted ? (
              <ClientOnly fallback={null}>
                <Suspense fallback={null}>
                  <CertificationsCarousel3D
                    certificates={CERTIFICATES}
                    activeIndex={activeIndex}
                    onActiveIndexChange={setActiveIndex}
                    onSelectCertificate={openCertificate}
                    isModalOpen={isModalOpen}
                    isSlideActive={isSectionActive}
                    onWebGLUnavailable={() => setWebglFailed(true)}
                    registerControls={registerControls}
                  />
                </Suspense>
              </ClientOnly>
            ) : null}
          </div>

          {/* Bottom legibility scrim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-15 h-60 bg-gradient-to-t from-[var(--cert-bg)] via-[color-mix(in_oklab,var(--cert-bg)_92%,transparent)] to-transparent sm:h-64"
          />

          {/* Bottom-left active certificate details */}
          {activeCert ? (
            <div className="pointer-events-none absolute inset-x-0 bottom-6 z-20 mx-auto max-w-7xl px-4 sm:bottom-10 sm:px-6 min-[900px]:pl-[152px]">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                <div
                  data-cert-ui="true"
                  className={`pointer-events-auto max-w-xl transition-opacity duration-150 ease-out ${
                    isTextFading ? "opacity-0" : "opacity-100"
                  }`}
                >
                  <p className="text-xs font-semibold tracking-[0.22em] text-[var(--cert-accent)] uppercase tabular-nums sm:text-sm">
                    {displayIndex + 1} / {CERTIFICATES.length}
                  </p>
                  <h2 className="mt-2 font-display text-lg leading-snug font-bold tracking-tight text-[var(--cert-fg)] text-balance sm:text-2xl md:text-3xl">
                    {activeCert.title}
                  </h2>
                  <p className="mt-1.5 text-xs font-medium text-[var(--cert-muted)] sm:text-sm">
                    <span>{activeCert.issuer}</span>
                    <span aria-hidden="true" className="mx-2 text-[var(--cert-muted)]">
                      ·
                    </span>
                    <span className="text-[var(--cert-muted)]">{activeCert.date}</span>
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => openCertificate(activeCert, displayIndex)}
                      className="btn-magnetic btn-arrow-slide inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[color-mix(in_oklab,var(--cert-accent)_35%,transparent)] bg-[color-mix(in_oklab,var(--cert-card)_90%,transparent)] px-5 py-2.5 text-xs font-semibold tracking-[0.06em] text-[var(--cert-fg)] backdrop-blur-md transition-colors hover:border-[color-mix(in_oklab,var(--cert-accent)_70%,transparent)] hover:bg-[var(--cert-card)] sm:text-sm"
                    >
                      <span>View certificate</span>
                      <ArrowUpRight className="btn-arrow-icon size-4 text-[var(--cert-accent)]" />
                    </button>

                    <div className="flex items-center gap-2 sm:hidden">
                      <button
                        type="button"
                        aria-label="Previous certificate"
                        onClick={() => carouselControlsRef.current.stepBy(-1)}
                        className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-[color-mix(in_oklab,var(--cert-accent)_25%,transparent)] bg-[color-mix(in_oklab,var(--cert-card)_85%,transparent)] text-[var(--cert-muted)] backdrop-blur transition-colors hover:border-[color-mix(in_oklab,var(--cert-accent)_55%,transparent)] hover:text-[var(--cert-fg)]"
                      >
                        <ChevronLeft className="size-5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next certificate"
                        onClick={() => carouselControlsRef.current.stepBy(1)}
                        className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-[color-mix(in_oklab,var(--cert-accent)_25%,transparent)] bg-[color-mix(in_oklab,var(--cert-card)_85%,transparent)] text-[var(--cert-muted)] backdrop-blur transition-colors hover:border-[color-mix(in_oklab,var(--cert-accent)_55%,transparent)] hover:text-[var(--cert-fg)]"
                      >
                        <ChevronRight className="size-5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Desktop discrete arrow buttons */}
                <div
                  data-cert-ui="true"
                  className="pointer-events-auto hidden items-center gap-3 sm:flex"
                >
                  <span className="mr-1 text-[11px] font-medium tracking-[0.16em] text-[var(--cert-muted)] uppercase">
                    Edges steer · Hover · ← →
                  </span>
                  <button
                    type="button"
                    aria-label="Previous certificate"
                    onClick={() => carouselControlsRef.current.stepBy(-1)}
                    className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-[color-mix(in_oklab,var(--cert-accent)_25%,transparent)] bg-[color-mix(in_oklab,var(--cert-card)_85%,transparent)] text-[var(--cert-muted)] backdrop-blur transition-colors hover:border-[color-mix(in_oklab,var(--cert-accent)_60%,transparent)] hover:bg-[var(--cert-card)] hover:text-[var(--cert-fg)]"
                  >
                    <ChevronLeft className="size-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next certificate"
                    onClick={() => carouselControlsRef.current.stepBy(1)}
                    className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-[color-mix(in_oklab,var(--cert-accent)_25%,transparent)] bg-[color-mix(in_oklab,var(--cert-card)_85%,transparent)] text-[var(--cert-muted)] backdrop-blur transition-colors hover:border-[color-mix(in_oklab,var(--cert-accent)_60%,transparent)] hover:bg-[var(--cert-card)] hover:text-[var(--cert-fg)]"
                  >
                    <ChevronRight className="size-5" />
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </>
      )}

      {/* Sub-1-second 5-line stacked kinetic click transition (portaled above header/rail) */}
      {mounted && transitionCert
        ? createPortal(
            <div
              aria-hidden="true"
              data-cert-transition="true"
              className="fixed inset-0 z-[115] flex flex-col justify-between overflow-hidden bg-[#040917] px-3 py-8 select-none sm:px-8 sm:py-10"
            >
              <style>{`
                @keyframes certTitleLineIn {
                  0% {
                    opacity: 0;
                    transform: translate3d(var(--shift-from, -24px), 12px, 0);
                  }
                  45% {
                    opacity: var(--line-opacity, 1);
                    transform: translate3d(0, 0, 0);
                  }
                  100% {
                    opacity: var(--line-opacity-end, var(--line-opacity, 1));
                    transform: translate3d(var(--shift-to, 10px), 0, 0);
                  }
                }
              `}</style>
              {[0, 1, 2, 3, 4].map((row) => {
                const isCenter = row === 2;
                const isInner = row === 1 || row === 3;
                const opacity = isCenter ? 1 : isInner ? 0.34 : 0.14;
                const shiftFrom = row % 2 === 0 ? "-24px" : "24px";
                const shiftTo = row % 2 === 0 ? "10px" : "-10px";

                return (
                  <div
                    key={row}
                    className="flex flex-1 items-center justify-center overflow-hidden"
                  >
                    <span
                      className={`block whitespace-nowrap text-center font-display font-bold tracking-tight uppercase leading-[0.95] ${getTransitionTitleSizeClass(
                        transitionCert.cert.title,
                      )} ${
                        isCenter
                          ? "text-white"
                          : isInner
                            ? "text-sky-200/80"
                            : "text-transparent [-webkit-text-stroke:1px_rgba(186,230,253,0.45)]"
                      }`}
                      style={
                        {
                          "--line-opacity": String(opacity),
                          "--line-opacity-end": String(isCenter ? 1 : opacity * 0.85),
                          "--shift-from": shiftFrom,
                          "--shift-to": shiftTo,
                          animation: `certTitleLineIn ${TRANSITION_DURATION_MS}ms cubic-bezier(0.16, 1, 0.3, 1) ${
                            row * 30
                          }ms both`,
                        } as React.CSSProperties
                      }
                    >
                      {transitionCert.cert.title}
                    </span>
                  </div>
                );
              })}
            </div>,
            document.body,
          )
        : null}

      {/* Full certificate detail modal (portaled to body above navbar & rail, with dedicated top Back bar) */}
      {mounted && detailCert
        ? createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label={detailCert.cert.title}
              onClick={closeAllOverlays}
              className="fixed inset-0 z-[120] flex flex-col bg-[#040814]/96 backdrop-blur-xl"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="mx-auto flex w-full max-w-6xl shrink-0 items-center justify-between gap-4 border-b border-sky-200/10 px-4 py-3.5 sm:px-8 sm:py-4"
              >
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={closeAllOverlays}
                  aria-label="Back to certifications"
                  className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border border-sky-200/25 bg-[#0b1533] px-4 py-2 text-xs font-semibold tracking-[0.14em] text-white uppercase shadow-md transition-colors hover:border-sky-300/65 hover:bg-[#13234f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                >
                  <ArrowLeft className="size-4" />
                  <span>Back</span>
                </button>

                <span className="text-xs font-semibold tracking-[0.2em] text-sky-300/85 uppercase tabular-nums">
                  {detailCert.index + 1} / {CERTIFICATES.length}
                </span>

                <button
                  type="button"
                  onClick={closeAllOverlays}
                  aria-label="Close certificate view"
                  className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-sky-200/25 bg-[#0b1533] text-white shadow-md transition-colors hover:border-sky-300/65 hover:bg-[#13234f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                >
                  <X className="size-4" />
                </button>
              </div>

              <figure
                onClick={(e) => e.stopPropagation()}
                className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col items-center justify-center px-4 py-5 sm:px-8 sm:py-6"
              >
                <div className="flex min-h-0 w-full flex-1 items-center justify-center">
                  <img
                    src={detailCert.cert.image}
                    alt={`${detailCert.cert.title} certificate from ${detailCert.cert.issuer}`}
                    className="max-h-[64vh] w-auto max-w-full rounded-xl border border-sky-200/20 bg-[#070f26] object-contain shadow-2xl sm:max-h-[70vh]"
                  />
                </div>

                <figcaption className="mt-4 max-w-2xl shrink-0 text-center">
                  <h3 className="font-display text-base font-bold text-white sm:text-xl">
                    {detailCert.cert.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-300/85 sm:text-sm">
                    {detailCert.cert.issuer} · {detailCert.cert.date}
                  </p>
                </figcaption>
              </figure>
            </div>,
            document.body,
          )
        : null}
    </section>
  );
}
