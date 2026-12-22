'use client';
import { useState } from 'react';
import styles from '../Admin.module.css';

export default function DemoLogin() {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setNotice('');
    try {
      const res = await fetch('/api/admin/otp', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'demo', email, code }),
      });
      if (res.ok) window.location.assign('/admin');
      else setNotice((await res.json()).message);
    } catch { setNotice('Unable to sign in. Please try again.'); }
    finally { setBusy(false); }
  }
  return <main className={styles.screen}>
    <section className={styles.card}>
      <img src="/media/logo.png" width="190" alt="Lexora" />
      <p className={styles.kicker}>Content administration</p>
      <h1>Demo access.</h1>
      <p>Review the content workspace and SEO tools using your preview credentials.</p>
      <form onSubmit={submit}>
        <label htmlFor="demo-email">Email address</label>
        <input id="demo-email" type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} />
        <label htmlFor="demo-password">Demo password</label>
        <input id="demo-password" type="password" autoComplete="current-password" required value={code} onChange={e=>setCode(e.target.value)} />
        <button disabled={busy} type="submit">{busy?'Signing in…':'Sign in'}</button>
      </form>
      {notice && <p role="status" className={styles.notice}>{notice}</p>}
      <a href="/admin/login">Email OTP login</a>
    </section>
  </main>;
}
