import { Github, Globe, Linkedin, Mail } from 'lucide-react';

export default function DeveloperCredit({ className = '' }) {
  return (
    <footer className={`flex flex-col items-center text-center ${className}`}>
      <p className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
        Designed and Developed by
      </p>
      <p className="mt-1 text-base font-semibold tracking-tight text-ink">
        Mukesh Katturi
      </p>
      <div className="mt-3 flex items-center justify-center gap-2.5">
        <a
          href="mailto:mukeshkatturi0723@gmail.com"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-subtle bg-[var(--ff-surface)] text-ink-secondary transition-colors hover:border-[#2f855a] hover:text-[#163a2b] dark:hover:text-[#7ee2a8]"
          aria-label="Send email to Mukesh Katturi"
          title="mukeshkatturi0723@gmail.com"
        >
          <Mail className="h-4 w-4" />
        </a>
        <a
          href="https://github.com/mukeshkatturi0723-dev"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-subtle bg-[var(--ff-surface)] text-ink-secondary transition-colors hover:border-[#2f855a] hover:text-[#163a2b] dark:hover:text-[#7ee2a8]"
          aria-label="Mukesh Katturi on GitHub"
          title="GitHub"
        >
          <Github className="h-4 w-4" />
        </a>
        <a
          href="https://www.linkedin.com/in/mukesh-katturi-043941253"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-subtle bg-[var(--ff-surface)] text-ink-secondary transition-colors hover:border-[#2f855a] hover:text-[#163a2b] dark:hover:text-[#7ee2a8]"
          aria-label="Mukesh Katturi on LinkedIn"
          title="LinkedIn"
        >
          <Linkedin className="h-4 w-4" />
        </a>
        <a
          href="https://portfolio-mukeshkatturi-70.vercel.app/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-subtle bg-[var(--ff-surface)] text-ink-secondary transition-colors hover:border-[#2f855a] hover:text-[#163a2b] dark:hover:text-[#7ee2a8]"
          aria-label="Mukesh Katturi Portfolio"
          title="Portfolio"
        >
          <Globe className="h-4 w-4" />
        </a>
      </div>
    </footer>
  );
}
