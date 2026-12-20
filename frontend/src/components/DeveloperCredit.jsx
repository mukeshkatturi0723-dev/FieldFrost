import { Github, Linkedin, Mail } from 'lucide-react';

export default function DeveloperCredit({ className = '' }) {
  return (
    <footer className={`flex flex-col items-center gap-2.5 text-center ${className}`}>
      <p className="text-xs text-ink-muted">
        Designed &amp; Developed by{' '}
        <span className="font-semibold text-ink">Mukesh Katturi</span>
      </p>
      <div className="flex items-center gap-2.5">
        <a
          href="mailto:mukeshkatturi0723@gmail.com"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-subtle bg-[var(--ff-surface)] text-ink-secondary transition-colors hover:border-[#2f855a] hover:text-[#163a2b] dark:hover:text-[#7ee2a8]"
          aria-label="Email Mukesh Katturi"
          title="Email"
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
      </div>
    </footer>
  );
}
