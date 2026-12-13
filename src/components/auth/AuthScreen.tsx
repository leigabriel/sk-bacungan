"use client";

import Link from "next/link";
import { ArrowLeft, Language, UserAdd, UserEdit, Users } from "reicon-react";
import { useState, type FormEvent, type InputHTMLAttributes } from "react";
import { T } from "@/components/T";
import { LegalLink } from "@/components/ui/LegalLink";
import {
  setLanguage,
  useDocumentLanguage,
  useLanguage,
} from "@/lib/language";

type Mode = "login" | "register";

const steps = [
  { Icon: UserAdd, tl: "Gumawa ng account", en: "Create your account" },
  { Icon: UserEdit, tl: "Kumpletuhin ang profile", en: "Complete your profile" },
  { Icon: Users, tl: "Sumali sa mga programa", en: "Join youth programs" },
];

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: { tl: string; en: string };
};

// Inputs have no `name` on purpose: nothing is submitted until sign-in exists.
function Field({ label, ...input }: FieldProps) {
  return (
    <label className="auth-field">
      <span>
        <T {...label} />
      </span>
      <input required {...input} />
    </label>
  );
}

export function AuthScreen() {
  const [mode, setMode] = useState<Mode>("login");
  const language = useLanguage();
  const isRegister = mode === "register";
  useDocumentLanguage(language);

  const preventSubmit = (event: FormEvent) => event.preventDefault();

  return (
    <main className="auth">
      <aside className="auth-aside">
        <Link className="auth-brand" href="/">
          SK Bacungan
        </Link>
        <div>
          <p className="auth-pill">Join the Kabataan</p>
          <p className="auth-headline">Start Your Journey</p>
          <p>
            <T
              tl="Sundin ang mga hakbang upang maihanda ang iyong account."
              en="Follow these simple steps to set up your account."
            />
          </p>
          <ol className="auth-steps">
            {steps.map(({ Icon, tl, en }) => (
              <li key={en}>
                <span aria-hidden="true">
                  <Icon size={20} />
                </span>
                <T tl={tl} en={en} />
              </li>
            ))}
          </ol>
        </div>
      </aside>

      <section className="auth-panel" aria-labelledby="auth-title">
        <div className="auth-top">
          <Link href="/" className="auth-back" aria-label="Back to Home">
            <ArrowLeft size={20} aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setLanguage(language === "en" ? "tl" : "en")}
            aria-label={
              language === "en" ? "Lumipat sa Filipino" : "Switch to English"
            }
          >
            <Language size={20} aria-hidden="true" />
            {language === "en" ? "FL" : "EN"}
          </button>
        </div>

        <div className="auth-box">
          <h1 id="auth-title">{isRegister ? "Join Us" : "Login"}</h1>

          <div className="auth-tabs">
            {(["login", "register"] as const).map((value) => (
              <button
                type="button"
                key={value}
                aria-pressed={mode === value}
                onClick={() => setMode(value)}
              >
                {value === "login" ? "Login" : "Register"}
              </button>
            ))}
          </div>

          <form
            key={mode}
            className="auth-form"
            method="post"
            onSubmit={preventSubmit}
          >
            {isRegister && (
              <div className="auth-row">
                <Field
                  label={{ tl: "Pangalan", en: "First name" }}
                  autoComplete="given-name"
                />
                <Field
                  label={{ tl: "Apelyido", en: "Last name" }}
                  autoComplete="family-name"
                />
              </div>
            )}
            <Field
              label={{ tl: "Email", en: "Email" }}
              type="email"
              autoComplete="email"
            />
            <Field
              label={{ tl: "Password", en: "Password" }}
              type="password"
              autoComplete={isRegister ? "new-password" : "current-password"}
            />
            {isRegister && (
              <>
                <Field
                  label={{
                    tl: "Kumpirmahin ang password",
                    en: "Confirm password",
                  }}
                  type="password"
                  autoComplete="new-password"
                />
                <div className="auth-consent">
                  <input id="consent" type="checkbox" required />
                  <span>
                    <label htmlFor="consent">
                      <T tl="Sumasang-ayon ako sa" en="I agree to the" />
                    </label>{" "}
                    <LegalLink document="terms">Terms</LegalLink> &{" "}
                    <LegalLink document="privacy">Privacy Policy</LegalLink>.
                  </span>
                </div>
              </>
            )}
            <button type="submit" className="auth-submit">
              {isRegister ? "Create account" : "Login"}
            </button>
          </form>

          <p className="auth-divider">
            <T tl="o" en="or" />
          </p>
          <button type="button" className="auth-google">
            <T tl="Magpatuloy gamit ang Google" en="Continue with Google" />
          </button>

          <p className="auth-fine">
            <T
              tl="Hindi pa aktibo ang pag-sign in."
              en="Sign-in is not active yet."
            />{" "}
            <LegalLink document="terms">Terms</LegalLink> ·{" "}
            <LegalLink document="privacy">Privacy Policy</LegalLink>
          </p>
        </div>
      </section>
    </main>
  );
}
