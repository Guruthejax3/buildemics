"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ArrowLeft, Check } from "lucide-react";
import BuildemicsLogo from "../../components/buildemics-logo";
import ThemeToggle from "../../components/theme-toggle";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [error, setError] = useState(""); const [notice, setNotice] = useState(""); const [busy, setBusy] = useState(false);
  async function continueWithGoogle() {
    setError(""); setNotice(""); setBusy(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      });
      if (oauthError) throw oauthError;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to continue with Google right now.");
      setBusy(false);
    }
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setNotice(""); setBusy(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error: signupError } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name }, emailRedirectTo: `${window.location.origin}/auth/callback` } });
      if (signupError) throw signupError;
      if (data.session) window.location.assign("/dashboard");
      else setNotice("Your sign-up is ready. Use the confirmation link in your email, then sign in with your password.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to create your account right now."); }
    finally { setBusy(false); }
  }
  return <main className="auth-page"><header className="auth-top"><Link className="brand" href="/"><BuildemicsLogo /></Link><div className="auth-top-actions"><ThemeToggle /><Link className="back-link" href="/"><ArrowLeft size={15} /> Back to directory</Link></div></header><section className="auth-shell"><div className="auth-art"><span className="auth-orbit orbit-one"/><span className="auth-orbit orbit-two"/><div className="auth-art-copy"><p className="eyebrow eyebrow-light">A SPACE FOR THE WORK IN PROGRESS</p><h1>Start with what<br />you’re curious about.</h1><p>Every profile begins as a private draft. You stay in control of what you share.</p></div><div className="auth-promise"><span><Check size={14} /></span> Private by default</div></div><div className="auth-form-wrap"><p className="eyebrow">STUDENT WORKSPACE</p><h2>Create your profile</h2><p className="auth-subtitle">A thoughtful place for your projects and research.</p><button className="google-auth-button" disabled={busy} onClick={continueWithGoogle} type="button"><GoogleMark /> Sign up with Google</button><div className="auth-divider"><span>or sign up with email</span></div><form className="auth-form" onSubmit={submit}><label>Your name<input autoComplete="name" onChange={(e) => setName(e.target.value)} required value={name} /></label><label>Email address<input autoComplete="email" onChange={(e) => setEmail(e.target.value)} required type="email" value={email} /></label><label>Password<input autoComplete="new-password" minLength={8} onChange={(e) => setPassword(e.target.value)} required type="password" value={password} /><small>Use at least 8 characters.</small></label>{error && <p className="form-error" role="alert">{error}</p>}{notice && <p className="form-notice" role="status">{notice}</p>}<button className="button button-primary auth-submit" disabled={busy} type="submit">{busy ? "Creating account…" : "Sign up"}</button></form><p className="auth-switch">Already have an account? <Link href="/login">Sign in</Link></p><p className="auth-privacy">Your profile stays private until you choose to publish it.</p></div></section></main>;
}

function GoogleMark() {
  return <svg aria-hidden="true" className="google-mark" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15Z"/><path fill="#FF3D00" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.1c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44Z"/><path fill="#4CAF50" d="M12.6 27.6a12 12 0 0 1 0-7.2v-5.3H5.8a20 20 0 0 0 0 17.8l6.8-5.3Z"/><path fill="#1976D2" d="M24 12c3 0 5.7 1 7.8 3.1l5.8-5.8A19.5 19.5 0 0 0 24 4 20 20 0 0 0 5.8 15.1l6.8 5.3C14.2 15.6 18.7 12 24 12Z"/></svg>;
}
