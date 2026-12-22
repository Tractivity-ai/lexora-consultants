'use client';
import { useState } from 'react';
import styles from '../Admin.module.css';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  async function submit(action) {
    setNotice(''); setBusy(true);
    try {
      const result = await fetch('/api/admin/otp', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, email, code }),
      });
      const data = await result.json().catch(() => null);
      setNotice(data?.message || 'The authentication server is temporarily unavailable. Please try again.');
      if (result.ok && action === 'send') setSent(true);
      if (result.ok && action === 'verify') window.location.assign('/admin');
    } catch { setNotice('Unable to connect. Please try again.'); }
    finally { setBusy(false); }
  }
  return <main className={styles.screen}>
    <section className={styles.card}>
      <img src="/media/logo.png" width="190" alt="Lexora" />
      <p className={styles.kicker}>Content administration</p>
      <h1>Welcome back.</h1>
      <p>Sign in with your authorised email address and a one-time verification code.</p>
      {process.env.NEXT_PUBLIC_KEYSTATIC_MODE === 'local' && <p className={styles.notice}>Local preview: use admin-preview@lexora.local and the test code supplied with the preview. No email is sent in this mode.</p>}
      <form onSubmit={event => { event.preventDefault(); submit(sent ? 'verify' : 'send'); }}>
        <label htmlFor="email">Email address</label>
        <input id="email" type="email" autoComplete="email" required value={email} disabled={sent} onChange={event => setEmail(event.target.value)} placeholder="name@example.com" />
        {sent && <><label htmlFor="otp">Verification code</label><input id="otp" type="text" inputMode="numeric" autoComplete="one-time-code" required pattern="[0-9]{6}" maxLength={6} value={code} onChange={event => setCode(event.target.value)} placeholder="000000" /></>}
        <button disabled={busy} type="submit">{busy ? 'Please wait…' : sent ? 'Verify and sign in' : 'Send verification code'}</button>
        {sent && <div className={styles.actions}><button type="button" disabled={busy} onClick={() => submit('send')}>Resend code</button><button type="button" onClick={() => {setSent(false);setCode('');setNotice('');}}>Change email</button></div>}
      </form>
      {notice && <p role="status" className={styles.notice}>{notice}</p>}
      <a href="/cinematic">Return to Lexora</a>
    </section>
  </main>;
}
