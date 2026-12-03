"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ArrowLeft, Mail, RotateCw } from "lucide-react";
import BuildemicsLogo from "../../components/buildemics-logo";
import ThemeToggle from "../../components/theme-toggle";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function sendCode(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault(); setError(""); setNotice(""); setBusy(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: sendError } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: false } });
      if (sendError) throw sendError;
      setCodeSent(true);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to send a sign-in code right now."); }
    finally { setBusy(false); }
  }

  async function verifyCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setNotice(""); setBusy(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: verifyError } = await supabase.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: "email" });
      if (verifyError) throw verifyError;
      window.location.assign("/dashboard");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "That code could not be verified. Check it and try again."); }
    finally { setBusy(false); }
  }

  function changeEmail() { setCodeSent(false); setCode(""); setError(""); setNotice(""); }

  return <main className="auth-page">
    <header className="auth-top"><Link className="brand" href="/"><BuildemicsLogo /></Link><div className="auth-top-actions"><ThemeToggle /><Link className="back-link" href="/"><ArrowLeft size={15} /> Back to directory</Link></div></header>
    <section className="auth-shell">
      <div className="auth-art"><span className="auth-orbit orbit-one"/><span className="auth-orbit orbit-two"/><div className="auth-art-copy"><p className="eyebrow eyebrow-light">YOUR WORK, YOUR STORY</p><h1>Keep following<br />the question.</h1><p>Build a profile for the ideas you’re exploring and the things you’re making.</p></div><span className="auth-art-caption">Young Minds. Real Research. Lasting Impact.</span></div>
      <div className="auth-form-wrap">
        <p className="eyebrow">STUDENT WORKSPACE</p>
        <h2>{codeSent ? "Enter your code" : "Welcome back"}</h2>
        <p className="auth-subtitle">{codeSent ? "One quick code and you’ll be back in your workspace." : "Get a one-time sign-in code sent to your email."}</p>
        {codeSent ? <form className="auth-form" onSubmit={(event) => void verifyCode(event)}>
          <p className="verification-note" role="status"><Mail size={16} /> Code sent to <strong>{email.trim()}</strong></p>
          <label>Email verification code<input autoComplete="one-time-code" autoFocus inputMode="numeric" maxLength={6} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} pattern="[0-9]{6}" placeholder="000000" required value={code} /></label>
          {error && <p className="form-error" role="alert">{error}</p>}{notice && <p className="form-notice" role="status">{notice}</p>}
          <button className="button button-primary auth-submit" disabled={busy || code.length !== 6} type="submit">{busy ? "Verifying…" : "Verify & continue"}</button>
          <div className="verification-actions"><button className="text-button" disabled={busy} onClick={() => void sendCode()} type="button"><RotateCw size={13} /> Resend code</button><button className="text-button" disabled={busy} onClick={changeEmail} type="button">Use a different email</button></div>
        </form> : <form className="auth-form" onSubmit={(event) => void sendCode(event)}>
          <label>Email address<input autoComplete="email" onChange={(event) => setEmail(event.target.value)} required type="email" value={email} /></label>
          {error && <p className="form-error" role="alert">{error}</p>}{notice && <p className="form-notice" role="status">{notice}</p>}
          <button className="button button-primary auth-submit" disabled={busy} type="submit">{busy ? "Sending code…" : "Email me a code"}</button>
        </form>}
        <p className="auth-switch">New to Buildemics? <Link href="/signup">Create your profile</Link></p>
        <p className="auth-privacy">Your profile stays private until you choose to publish it.</p>
      </div>
    </section>
  </main>;
}
