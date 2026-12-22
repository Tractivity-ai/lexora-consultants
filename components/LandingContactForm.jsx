'use client';

import { useRef, useState } from 'react';
import { firmContact } from './siteInfo';
import styles from './Landing.module.css';

export default function LandingContactForm({ topics }) {
  const [state, setState] = useState('idle');
  const sending = useRef(false);

  async function send(event) {
    event.preventDefault();
    if (sending.current) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    if (values.get('website')) return;
    const field = key => String(values.get(key) || '').trim();
    sending.current = true;
    setState('sending');
    try {
      const response = await fetch('https://formsubmit.co/ajax/lexoraconsultants@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: field('name'), email: field('email'), phone: field('phone'),
          matter: field('matter'), message: field('message'),
          _subject: 'Website enquiry: ' + field('matter'),
          _template: 'table', _captcha: 'false', _replyto: field('email'),
        }),
      });
      const result = await response.json();
      if (!response.ok || String(result.success) !== 'true') throw new Error('Submission failed');
      form.reset();
      setState('sent');
    } catch {
      setState('error');
    } finally {
      sending.current = false;
    }
  }

  if (state === 'sent') return <div className={styles.formSuccess} role="status">
    <h3>Enquiry submitted.</h3>
    <p>Thank you for contacting Lexora.</p>
    <button className={styles.buttonSecondary} type="button" onClick={() => setState('idle')}>Send another enquiry</button>
  </div>;

  return <form className={styles.enquiryForm} onSubmit={send} aria-describedby="enquiry-guidance" aria-busy={state === 'sending'}>
    <div className={styles.inputPair}>
      <label>Full name<input name="name" autoComplete="name" required maxLength={100} placeholder="Your name" /></label>
      <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="Your email" /></label>
    </div>
    <div className={styles.inputPair}>
      <label>Phone (optional)<input name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={25} placeholder="Your phone number" /></label>
      <label>Subject<select name="matter" defaultValue="" required>
        <option value="" disabled>Select a practice area</option>
        {topics.map(title => <option key={title}>{title}</option>)}
        <option>General enquiry</option>
      </select></label>
    </div>
    <label>Message<textarea name="message" rows={4} maxLength={750} required placeholder="A brief description of your enquiry" /></label>
    <input className={styles.formTrap} name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
    <p id="enquiry-guidance" className={styles.formGuidance}>This form uses FormSubmit to deliver your enquiry by email. Please share only general information and arrange an appropriate communication channel before sharing confidential documents or sensitive records.</p>
    <button className={styles.button} type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send enquiry'}</button>
    {state === 'error' && <p role="alert" className={styles.formError}>Your enquiry could not be submitted. Please call {firmContact.phone} or email {firmContact.email}.</p>}
  </form>;
}
