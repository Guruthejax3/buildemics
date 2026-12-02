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
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setNotice(""); setBusy(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error: signupError } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name }, emailRedirectTo: `${window.location.origin}/auth/callback` } });
      if (signupError) throw signupError;
      if (data.session) window.location.assign("/dashboard");
      else setNotice("Check your email to confirm your account, then come back to sign in.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to create your account right now."); }
    finally { setBusy(false); }
  }
  return <main className="auth-page"><header className="auth-top"><Link className="brand" href="/"><BuildemicsLogo /></Link><div className="auth-top-actions"><ThemeToggle /><Link className="back-link" href="/"><ArrowLeft size={15} /> Back to directory</Link></div></header><section className="auth-shell"><div className="auth-art"><span className="auth-orbit orbit-one"/><span className="auth-orbit orbit-two"/><div className="auth-art-copy"><p className="eyebrow eyebrow-light">A SPACE FOR THE WORK IN PROGRESS</p><h1>Start with what<br />you’re curious about.</h1><p>Every profile begins as a private draft. You stay in control of what you share.</p></div><div className="auth-promise"><span><Check size={14} /></span> Private by default</div></div><div className="auth-form-wrap"><p className="eyebrow">STUDENT WORKSPACE</p><h2>Create your profile</h2><p className="auth-subtitle">A thoughtful place for your projects and research.</p><form className="auth-form" onSubmit={submit}><label>Your name<input autoComplete="name" onChange={(e) => setName(e.target.value)} required value={name} /></label><label>Email address<input autoComplete="email" onChange={(e) => setEmail(e.target.value)} required type="email" value={email} /></label><label>Password<input autoComplete="new-password" minLength={8} onChange={(e) => setPassword(e.target.value)} required type="password" value={password} /><small>Use at least 8 characters.</small></label>{error && <p className="form-error" role="alert">{error}</p>}{notice && <p className="form-notice" role="status">{notice}</p>}<button className="button button-primary auth-submit" disabled={busy} type="submit">{busy ? "Creating account…" : "Create account"}</button></form><p className="auth-switch">Already have an account? <Link href="/login">Sign in</Link></p><p className="auth-privacy">Your profile stays private until you choose to publish it.</p></div></section></main>;
}
