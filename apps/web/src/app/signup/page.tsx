"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ArrowLeft, Check, Mail, RotateCw } from "lucide-react";
import BuildemicsLogo from "../../components/buildemics-logo";
import ThemeToggle from "../../components/theme-toggle";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function sendCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setNotice(""); setBusy(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error: signupError } = await supabase.auth.signUp({
        email: email.trim(), password,
        options: { data: { full_name: name.trim() } },
      });
      if (signupError) throw signupError;
      if (data.session) {
        window.location.assign("/dashboard");
        return;
      }
      setCodeSent(true);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to create your account right now."); }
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

  async function resendCode() {
    setError(""); setNotice(""); setBusy(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: resendError } = await supabase.auth.resend({ type: "signup", email: email.trim() });
      if (resendError) throw resendError;
      setNotice(`A new code is on its way to ${email.trim()}.`);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not send another code yet."); }
    finally { setBusy(false); }
  }

  function changeEmail() { setCodeSent(false); setCode(""); setError(""); setNotice(""); }

  return <main className="auth-page">
    <header className="auth-top"><Link className="brand" href="/"><BuildemicsLogo /></Link><div className="auth-top-actions"><ThemeToggle /><Link className="back-link" href="/"><ArrowLeft size={15} /> Back to directory</Link></div></header>
    <section className="auth-shell">
      <div className="auth-art"><span className="auth-orbit orbit-one"/><span className="auth-orbit orbit-two"/><div className="auth-art-copy"><p className="eyebrow eyebrow-light">A SPACE FOR THE WORK IN PROGRESS</p><h1>Start with what<br />you’re curious about.</h1><p>Every profile begins as a private draft. You stay in control of what you share.</p></div><div className="auth-promise"><span><Check size={14} /></span> Private by default</div></div>
      <div className="auth-form-wrap">
        <p className="eyebrow">STUDENT WORKSPACE</p>
        <h2>{codeSent ? "Check your inbox" : "Create your profile"}</h2>
        <p className="auth-subtitle">{codeSent ? "Verify your email with a one-time code. No email link needed." : "A thoughtful place for your projects and research."}</p>
        {codeSent ? <form className="auth-form" onSubmit={(event) => void verifyCode(event)}>
          <p className="verification-note" role="status"><Mail size={16} /> Code sent to <strong>{email.trim()}</strong></p>
          <label>Email verification code<input autoComplete="one-time-code" autoFocus inputMode="numeric" maxLength={6} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} pattern="[0-9]{6}" placeholder="000000" required value={code} /></label>
          {error && <p className="form-error" role="alert">{error}</p>}{notice && <p className="form-notice" role="status">{notice}</p>}
          <button className="button button-primary auth-submit" disabled={busy || code.length !== 6} type="submit">{busy ? "Verifying…" : "Verify & continue"}</button>
          <div className="verification-actions"><button className="text-button" disabled={busy} onClick={() => void resendCode()} type="button"><RotateCw size={13} /> Resend code</button><button className="text-button" disabled={busy} onClick={changeEmail} type="button">Use a different email</button></div>
        </form> : <form className="auth-form" onSubmit={(event) => void sendCode(event)}>
          <label>Your name<input autoComplete="name" onChange={(event) => setName(event.target.value)} required value={name} /></label>
          <label>Email address<input autoComplete="email" onChange={(event) => setEmail(event.target.value)} required type="email" value={email} /></label>
          <label>Password<input autoComplete="new-password" minLength={8} onChange={(event) => setPassword(event.target.value)} required type="password" value={password} /><small>Use at least 8 characters.</small></label>
          {error && <p className="form-error" role="alert">{error}</p>}{notice && <p className="form-notice" role="status">{notice}</p>}
          <button className="button button-primary auth-submit" disabled={busy} type="submit">{busy ? "Sending code…" : "Email me a code"}</button>
        </form>}
        <p className="auth-switch">Already have an account? <Link href="/login">Sign in</Link></p>
        <p className="auth-privacy">Your profile stays private until you choose to publish it.</p>
      </div>
    </section>
  </main>;
}
