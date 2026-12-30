import { useState } from "react";
import {
  Github,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Code2,
  ExternalLink,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
} from "lucide-react";
import { PROFILE } from "@/data/portfolio";
import { CopyEmailButton } from "./CopyEmailButton";
import { Reveal, SectionHeading } from "./ui-bits";
import { toast } from "sonner";

const FORMSPREE_ENDPOINT = "https://formspree.io/f/xvkpedpg";

const socials = [
  {
    href: `mailto:${PROFILE.email}`,
    ariaLabel: "Send Email",
    icon: Mail,
    tooltip: "Email Me",
    target: "_self",
  },
  {
    href: PROFILE.linkedin,
    ariaLabel: "LinkedIn Profile",
    icon: Linkedin,
    tooltip: "LinkedIn",
    target: "_blank",
  },
  {
    href: PROFILE.github,
    ariaLabel: "GitHub Profile",
    icon: Github,
    tooltip: "GitHub",
    target: "_blank",
  },
  {
    href: PROFILE.leetcode,
    ariaLabel: "LeetCode Profile",
    icon: Code2,
    tooltip: "LeetCode",
    target: "_blank",
  },
];

export function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      toast.error("Please fill in all required fields (Name, Email, Message).");
      return;
    }

    setStatus("submitting");
    setErrorMessage("");

    try {
      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          subject: formData.subject || "New Portfolio Contact Message",
          message: formData.message,
        }),
      });

      if (response.ok) {
        setStatus("success");
        setFormData({ name: "", email: "", subject: "", message: "" });
        toast.success("Thank you! Your message has been sent successfully.");
      } else {
        const data = await response.json().catch(() => ({}));
        const msg = data.error || "There was an error submitting the form. Please try again.";
        setStatus("error");
        setErrorMessage(msg);
        toast.error(msg);
      }
    } catch (err) {
      setStatus("error");
      const msg = "Network error. Please check your connection and try again.";
      setErrorMessage(msg);
      toast.error(msg);
    }
  };

  return (
    <section id="contact" className="relative py-20 sm:py-24">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 min-[900px]:pl-[152px]">
        <div className="mx-auto w-full max-w-6xl">
          <Reveal>
            <SectionHeading
              eyebrow="Contact"
              title="Contact Me"
              description="Got a question, job proposal, or AI project in mind? Reach out directly or send a message below."
            />
          </Reveal>

          {/* Single Unified Contact Box */}
          <Reveal delay={180}>
            <div className="mt-10 w-full glass-panel rounded-3xl p-6 sm:p-10 shadow-[var(--shadow-elegant)] border border-border/80">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                {/* Left Side: Contact Information & Direct Links */}
                <div className="lg:col-span-5 flex flex-col justify-between h-full space-y-6">
                  <div>
                    <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary-glow uppercase tracking-wider">
                      <span className="size-2 rounded-full bg-emerald-400" />
                      Open to placements &amp; internships
                    </span>

                    <h2 className="mt-4 text-2xl font-bold sm:text-3xl lg:text-4xl text-foreground leading-tight">
                      Let&apos;s <span className="text-primary-glow">connect</span> &amp; build
                      something special
                    </h2>

                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                      I seek to push the limits of creativity to build high-engaging, user-friendly
                      interactive experiences &amp; AI solutions. Feel free to reach out anytime!
                    </p>
                  </div>

                  {/* Info Cards */}
                  <div className="space-y-3 pt-2">
                    {/* Email Card */}
                    <div className="glass-panel group flex items-center justify-between rounded-2xl p-3.5 sm:p-4 gap-3 transition-colors hover:border-primary/60 hover:bg-surface-2/80">
                      <a
                        href={`mailto:${PROFILE.email}`}
                        className="flex min-w-0 flex-1 items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-border bg-surface-2/80 text-primary-glow shadow-sm">
                            <Mail className="size-5" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                              Email
                            </p>
                            <p className="truncate text-xs sm:text-sm font-bold text-foreground group-hover:text-primary-glow transition-colors">
                              {PROFILE.email}
                            </p>
                          </div>
                        </div>
                        <span className="btn-arrow-slide inline-flex shrink-0 items-center gap-1 rounded-lg border border-primary/30 bg-primary/10 px-2.5 py-1 text-[11px] font-bold text-primary-glow transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                          Send <ExternalLink className="btn-arrow-icon size-3" />
                        </span>
                      </a>
                      <CopyEmailButton email={PROFILE.email} />
                    </div>

                    {/* Phone Card */}
                    <a
                      href={`tel:${PROFILE.phone.replace(/\s/g, "")}`}
                      className="glass-panel group flex items-center justify-between rounded-2xl p-3.5 sm:p-4 gap-3 transition-colors hover:border-primary/60 hover:bg-surface-2/80"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-border bg-surface-2/80 text-primary-glow shadow-sm">
                          <Phone className="size-5" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                            Phone
                          </p>
                          <p className="truncate text-xs sm:text-sm font-bold text-foreground group-hover:text-primary-glow transition-colors">
                            {PROFILE.phone}
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border bg-surface-2/60 px-2.5 py-1 text-[11px] font-bold text-muted-foreground transition-colors group-hover:text-foreground">
                        Call
                      </span>
                    </a>

                    {/* Location Card */}
                    <div className="glass-panel flex items-center justify-between rounded-2xl p-3.5 sm:p-4 gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-border bg-surface-2/80 text-primary-glow shadow-sm">
                          <MapPin className="size-5" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                            Location
                          </p>
                          <p className="truncate text-xs sm:text-sm font-bold text-foreground">
                            {PROFILE.location}
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border bg-surface-2/60 px-2.5 py-1 text-[11px] font-bold text-muted-foreground">
                        Chennai, IN
                      </span>
                    </div>
                  </div>

                  {/* Social Networks Bar */}
                  <div className="pt-4 border-t border-border/60">
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground mb-3">
                      Connect Directly
                    </p>
                    <div className="flex items-center gap-3 flex-wrap">
                      {socials.map((s) => (
                        <a
                          key={s.tooltip}
                          href={s.href}
                          target={s.target}
                          rel={s.target === "_blank" ? "noopener noreferrer" : undefined}
                          aria-label={s.ariaLabel}
                          title={s.tooltip}
                          className="group relative grid size-11 place-items-center rounded-2xl border border-border/80 bg-surface-2/70 text-foreground/80 transition-colors duration-200 hover:border-primary-glow hover:bg-primary hover:text-primary-foreground"
                        >
                          <s.icon className="size-5" />
                        </a>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Side: Formspree Interactive Form */}
                <div className="lg:col-span-7 lg:border-l lg:border-border/60 lg:pl-10">
                  <div className="flex items-center gap-2 text-primary-glow mb-1">
                    <Sparkles className="size-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">
                      Send a Direct Email
                    </span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-foreground mb-6">
                    Get in <span className="text-primary-glow">Touch</span>
                  </h3>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {/* Name */}
                      <div className="space-y-1.5">
                        <label
                          htmlFor="contact-name"
                          className="text-xs font-semibold text-foreground/80 uppercase tracking-wider"
                        >
                          Your Name <span className="text-destructive">*</span>
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          name="name"
                          required
                          value={formData.name}
                          onChange={handleChange}
                          placeholder=""
                          className="w-full rounded-2xl border border-border/80 bg-surface-2/60 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-primary-glow focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
                        />
                      </div>

                      {/* Email */}
                      <div className="space-y-1.5">
                        <label
                          htmlFor="contact-email"
                          className="text-xs font-semibold text-foreground/80 uppercase tracking-wider"
                        >
                          Your Email <span className="text-destructive">*</span>
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          name="email"
                          required
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="yourname@gmail.com"
                          className="w-full rounded-2xl border border-border/80 bg-surface-2/60 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-primary-glow focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
                        />
                      </div>
                    </div>

                    {/* Subject */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="contact-subject"
                        className="text-xs font-semibold text-foreground/80 uppercase tracking-wider"
                      >
                        Subject
                      </label>
                      <input
                        id="contact-subject"
                        type="text"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        placeholder=""
                        className="w-full rounded-2xl border border-border/80 bg-surface-2/60 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-primary-glow focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
                      />
                    </div>

                    {/* Message */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="contact-message"
                        className="text-xs font-semibold text-foreground/80 uppercase tracking-wider"
                      >
                        Message <span className="text-destructive">*</span>
                      </label>
                      <textarea
                        id="contact-message"
                        name="message"
                        required
                        rows={4}
                        value={formData.message}
                        onChange={handleChange}
                        placeholder=""
                        className="w-full rounded-2xl border border-border/80 bg-surface-2/60 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-primary-glow focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all resize-none"
                      />
                    </div>

                    {/* Status alerts */}
                    {status === "success" && (
                      <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-400 text-sm">
                        <CheckCircle2 className="size-5 shrink-0" />
                        <span>
                          Your message has been sent successfully! I will reply to you soon.
                        </span>
                      </div>
                    )}

                    {status === "error" && (
                      <div className="flex items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-destructive text-sm">
                        <AlertCircle className="size-5 shrink-0" />
                        <span>
                          {errorMessage || "Failed to send message. Please try emailing directly."}
                        </span>
                      </div>
                    )}

                    {/* Submit button + email app fallback */}
                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <button
                        id="contact-submit-btn"
                        type="submit"
                        disabled={status === "submitting"}
                        className="btn-magnetic btn-shine w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-2xl bg-primary px-8 py-3.5 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60 disabled:pointer-events-none cursor-pointer"
                      >
                        {status === "submitting" ? (
                          <>
                            <Loader2 className="size-4 animate-spin" />
                            Sending...
                          </>
                        ) : (
                          <>
                            <Send className="size-4" />
                            Send Message
                          </>
                        )}
                      </button>

                      <a
                        href={`mailto:${PROFILE.email}?subject=${encodeURIComponent(
                          formData.subject || "Portfolio Inquiry",
                        )}&body=${encodeURIComponent(
                          formData.message
                            ? `${formData.message}\n\nFrom ${formData.name || "Visitor"}`
                            : "",
                        )}`}
                        className="btn-magnetic w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl border border-border bg-surface-2/60 px-5 py-3.5 text-sm font-semibold text-foreground transition-colors hover:border-primary/50 hover:bg-surface-2"
                      >
                        <Mail className="size-4 text-primary-glow" />
                        Open in email app
                      </a>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
