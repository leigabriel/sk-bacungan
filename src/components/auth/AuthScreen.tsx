"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Google,
  Language,
  UserAdd,
  UserEdit,
  Users,
} from "reicon-react";
import { useState, type FormEvent, type InputHTMLAttributes } from "react";
import { T } from "@/components/T";
import { LegalLink } from "@/components/ui/LegalLink";
import { Spinner } from "@/components/ui/Spinner";
import {
  setLanguage,
  useDocumentLanguage,
  useLanguage,
} from "@/lib/language";
import { friendlyError } from "@/lib/query";
import { db } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { toast } from "@/lib/toast";

type Mode = "login" | "register";

const steps = [
  { Icon: UserAdd, tl: "Gumawa ng account", en: "Create your account" },
  { Icon: UserEdit, tl: "Kumpletuhin ang profile", en: "Complete your profile" },
  { Icon: Users, tl: "Sumali sa mga programa", en: "Join youth programs" },
];

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: { tl: string; en: string };
};

function Field({ label, type, ...input }: FieldProps) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="auth-field">
      <label>
        <span>
          <T {...label} />
        </span>
        <input
          required
          {...input}
          type={isPassword && visible ? "text" : type}
        />
      </label>
      {isPassword && (
        <button
          type="button"
          className="auth-eye"
          aria-pressed={visible}
          aria-label="Show password"
          onClick={() => setVisible((value) => !value)}
        >
          {visible ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      )}
    </div>
  );
}

type Notice = { tone: "error" | "success"; tl: string; en: string };

const error = (tl: string, en: string): Notice => ({ tone: "error", tl, en });

/** Plain-language versions of the common Supabase Auth errors. */
function authError(cause: unknown): Notice {
  const message = friendlyError(cause);
  if (/invalid login credentials/i.test(message)) {
    return error("Mali ang email o password.", "Wrong email or password.");
  }
  if (/already registered|already been registered/i.test(message)) {
    return error(
      "May account na ang email na ito.",
      "That email already has an account.",
    );
  }
  if (/password should be at least/i.test(message)) {
    return error(
      "Dapat hindi bababa sa 8 character ang password.",
      "Use a password of at least 8 characters.",
    );
  }
  if (/email not confirmed/i.test(message)) {
    return error(
      "Kumpirmahin muna ang iyong email.",
      "Confirm your email first.",
    );
  }
  return error(message, message);
}

/** A local path to return to after login, never another site. */
function returnPath() {
  const next = new URLSearchParams(window.location.search).get("next");
  return next && /^\/(?![/\\])/.test(next) ? next : null;
}

export function AuthScreen() {
  const [mode, setMode] = useState<Mode>("login");
  const language = useLanguage();
  const isRegister = mode === "register";
  useDocumentLanguage(language);

  const [busy, setBusy] = useState(false);

  const show = (notice: Notice) =>
    notice.tone === "error"
      ? toast.error({ tl: notice.tl, en: notice.en })
      : toast.success({ tl: notice.tl, en: notice.en });

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    const password = String(form.get("password") ?? "");

    if (!isSupabaseConfigured) {
      return show(
        error(
          "Hindi pa magagamit ang login ngayon. Subukan muli mamaya.",
          "Login is not available right now. Please try again later.",
        ),
      );
    }
    if (isRegister) {
      if (!value("first_name") || !value("last_name")) {
        return show(
          error("Ilagay ang iyong pangalan.", "Enter your name."),
        );
      }
      if (password.length < 8) {
        return show(
          error(
            "Dapat hindi bababa sa 8 character ang password.",
            "Use a password of at least 8 characters.",
          ),
        );
      }
      if (password !== String(form.get("confirm"))) {
        return show(
          error("Hindi magkapareho ang password.", "Passwords do not match."),
        );
      }
    }

    setBusy(true);
    try {
      const auth = db().auth;
      const credentials = { email: value("email"), password };
      const { data, error: failure } = isRegister
        ? await auth.signUp({
            ...credentials,
            options: {
              data: {
                first_name: value("first_name"),
                last_name: value("last_name"),
              },
            },
          })
        : await auth.signInWithPassword(credentials);
      if (failure) throw failure;

      if (!data.session) {
        setBusy(false);
        return show({
          tone: "success",
          tl: "Nagawa ang account. Kumpirmahin ang iyong email bago mag-login.",
          en: "Account created. Confirm your email before logging in.",
        });
      }

      const { data: profile, error: profileError } = await db()
        .from("profiles")
        .select("role,status")
        .eq("id", data.session.user.id)
        .single();
      if (profileError) throw profileError;
      if (profile.status !== "active") {
        await auth.signOut();
        setBusy(false);
        return show(
          error(
            "Naka-deactivate ang account na ito. Lumapit sa SK.",
            "This account is deactivated. Please contact the SK.",
          ),
        );
      }

      show({
        tone: "success",
        tl: "Matagumpay! Binubuksan ang iyong dashboard…",
        en: "Welcome! Opening your dashboard…",
      });
      window.location.assign(
        returnPath() ?? (profile.role === "admin" ? "/admin" : "/dashboard"),
      );
    } catch (cause) {
      setBusy(false);
      show(authError(cause));
    }
  };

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
                onClick={() => {
                  setMode(value);
                              }}
              >
                {value === "login" ? "Login" : "Register"}
              </button>
            ))}
          </div>

          <form
            key={mode}
            className="auth-form"
            method="post"
            onSubmit={submit}
          >
            {isRegister && (
              <div className="auth-row">
                <Field
                  label={{ tl: "Pangalan", en: "First name" }}
                  name="first_name"
                  maxLength={80}
                  autoComplete="given-name"
                />
                <Field
                  label={{ tl: "Apelyido", en: "Last name" }}
                  name="last_name"
                  maxLength={80}
                  autoComplete="family-name"
                />
              </div>
            )}
            <Field
              label={{ tl: "Email", en: "Email" }}
              name="email"
              type="email"
              autoComplete="email"
            />
            <Field
              label={{ tl: "Password", en: "Password" }}
              name="password"
              type="password"
              minLength={isRegister ? 8 : undefined}
              autoComplete={isRegister ? "new-password" : "current-password"}
            />
            {isRegister && (
              <>
                <Field
                  label={{
                    tl: "Kumpirmahin ang password",
                    en: "Confirm password",
                  }}
                  name="confirm"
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
            <button type="submit" className="auth-submit" disabled={busy}>
              {busy && <Spinner />}
              {isRegister ? "Create account" : "Login"}
            </button>
          </form>

          <p className="auth-divider">
            <T tl="o" en="or" />
          </p>
          <button type="button" className="auth-google">
            <Google size={20} aria-hidden="true" />
            <T tl="Magpatuloy gamit ang Google" en="Continue with Google" />
          </button>

          <p className="auth-fine">
            <LegalLink document="terms">Terms</LegalLink> ·{" "}
            <LegalLink document="privacy">Privacy Policy</LegalLink>
          </p>
        </div>
      </section>
    </main>
  );
}
