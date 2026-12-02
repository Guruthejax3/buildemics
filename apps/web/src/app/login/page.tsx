"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ArrowLeft } from "lucide-react";
import BuildemicsLogo from "../../components/buildemics-logo";
import ThemeToggle from "../../components/theme-toggle";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) throw signInError;
      window.location.assign("/dashboard");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to sign in right now."); setBusy(false); }
  }
  return <main className="auth-page"><header className="auth-top"><Link className="brand" href="/"><BuildemicsLogo /></Link><div className="auth-top-actions"><ThemeToggle /><Link className="back-link" href="/"><ArrowLeft size={15} /> Back to directory</Link></div></header><section className="auth-shell"><div className="auth-art"><span className="auth-orbit orbit-one"/><span className="auth-orbit orbit-two"/><div className="auth-art-copy"><p className="eyebrow eyebrow-light">YOUR WORK, YOUR STORY</p><h1>Keep following<br />the question.</h1><p>Build a profile for the ideas you’re exploring and the things you’re making.</p></div><span className="auth-art-caption">Young Minds. Real Research. Lasting Impact.</span></div><div className="auth-form-wrap"><p className="eyebrow">STUDENT WORKSPACE</p><h2>Welcome back</h2><p className="auth-subtitle">Sign in to keep shaping your profile.</p><form className="auth-form" onSubmit={submit}><label>Email address<input autoComplete="email" onChange={(e) => setEmail(e.target.value)} required type="email" value={email} /></label><label>Password<input autoComplete="current-password" onChange={(e) => setPassword(e.target.value)} required type="password" value={password} /></label>{error && <p className="form-error" role="alert">{error}</p>}<button className="button button-primary auth-submit" disabled={busy} type="submit">{busy ? "Signing in…" : "Sign in"}</button></form><p className="auth-switch">New to Buildemics? <Link href="/signup">Create your profile</Link></p><p className="auth-privacy">Your profile stays private until you choose to publish it.</p></div></section></main>;
}
