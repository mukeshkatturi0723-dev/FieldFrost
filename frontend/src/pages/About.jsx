import { Cloud, Database, Lock, Mic, Server, ShieldAlert, Smartphone, Sprout } from 'lucide-react';

const AWS_SERVICES = [
  { name: 'AWS Amplify', role: 'Frontend Hosting (React + Vite PWA)', icon: Smartphone },
  { name: 'Amazon Cognito', role: 'Farmer Auth & JWT (replaces demo authService)', icon: Lock },
  { name: 'API Gateway + Lambda', role: 'Python APIs for weather, risk, fields & reports', icon: Server },
  { name: 'Amazon Polly + Transcribe', role: 'Production Neural Indian-language voice & STT', icon: Mic },
  { name: 'DynamoDB + S3', role: 'Plot records, reports & presigned leaf photo storage', icon: Database },
  { name: 'Amazon SNS', role: 'SMS / voice alerts for non-smartphone farmers', icon: Cloud },
];

export default function About() {
  return (
    <div className="max-w-4xl space-y-6">
      <section>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          About FieldFrost
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Smarter Winter Decisions for Every Field — Built for the AWS Hackathon.
        </p>
      </section>

      <section className="card-surface space-y-5 p-6">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#163a2b] text-white">
            <Sprout className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-ink">
              Visual-First, Voice-First Agricultural Intelligence
            </h2>
            <p className="text-xs text-ink-muted">
              6 Indian Languages · Live Open-Meteo Weather · Offline-Ready · Free Helpline Integration
            </p>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-ink-secondary">
          FieldFrost helps farmers with limited reading ability make timely
          winter crop decisions using real photographs, live weather forecasts,
          spray &amp; irrigation guidance, disease remedies, and natural spoken
          audio in Telugu, Tamil, Hindi, Kannada, Malayalam, and English.
        </p>
      </section>

      {/* AWS Hackathon Production Blueprint */}
      <section className="card-surface p-6">
        <h2 className="text-base font-semibold text-ink">
          Planned AWS Production Architecture
        </h2>
        <p className="mt-1 text-xs text-ink-muted">
          Service abstractions in <code>src/services/</code> are already prepared for zero-rewrite AWS integration (no fake AWS calls or hardcoded credentials in the frontend).
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {AWS_SERVICES.map(({ name, role, icon: Icon }) => (
            <div key={name} className="surface-muted rounded-xl p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-ink">
                <Icon className="h-4 w-4 text-[#2f855a] dark:text-[#6ed497]" />
                {name}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">{role}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="card-surface flex items-start gap-3 p-5 text-xs leading-relaxed text-ink-secondary">
        <ShieldAlert className="mt-0.5 h-4.5 w-4.5 shrink-0 text-amber-600" />
        <p>
          <strong>Transparency:</strong> Weather is fetched live from Open-Meteo.
          Crop risk scores, spray windows, and disease references are helpful
          guidance — not scientifically validated medical/agronomic prescriptions.
          Always confirm chemical dosages with your local Agriculture Officer or
          the free Kisan Call Centre (<strong>1800-180-1551</strong>).
        </p>
      </section>
    </div>
  );
}
