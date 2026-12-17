'use client';

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { portfolioData } from '../data/portfolio';
import { useLens } from '../components/lens/LensContext';

const { contact } = portfolioData;
const EMPTY = { name: '', email: '', subject: '', message: '' };

type Status = { kind: 'idle' | 'sending' | 'sent' | 'error'; text: string };

export default function ContactSection() {
  const engine = useLens();
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState<Status>({ kind: 'idle', text: '' });
  const submitRef = useRef<HTMLButtonElement>(null);

  // Back to the plain label a few seconds after a successful send.
  useEffect(() => {
    if (status.kind !== 'sent') return;
    const id = window.setTimeout(() => setStatus({ kind: 'idle', text: '' }), 5000);
    return () => window.clearTimeout(id);
  }, [status.kind]);

  const onChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    engine.typed(e.target);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus({ kind: 'sending', text: '' });
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? 'Failed to send message.');
      setForm(EMPTY);
      setStatus({ kind: 'sent', text: 'Message sent. Looking forward to our chat.' });
      if (submitRef.current) engine.burst(submitRef.current);
    } catch (err) {
      setStatus({ kind: 'error', text: err instanceof Error ? err.message : 'Something went wrong. Try again.' });
    }
  };

  const sending = status.kind === 'sending';

  return (
    <div data-scroll="" className="scroll fade">
      <div className="contact-wrap">
        <h1 data-title="" className="h1-page contact-title">
          <span>Let&apos;s build</span>
          <span className="b">something great.</span>
        </h1>
        <div className="contact-grid">
          <div data-in="" className="contact-info">
            <p className="contact-lede">Whether you have a question, a project idea, or just want to connect, I&apos;d love to hear from you.</p>
            <div className="contact-mail">
              <a className="lk lk-big" href={`mailto:${contact.email}`}>
                {contact.email}
              </a>
              <p>{contact.location}</p>
            </div>
            <div className="elsewhere">
              <a className="lk" href={contact.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
              <a className="lk" href={contact.github} target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
            </div>
          </div>
          <form data-in="" className="contact-form" onSubmit={onSubmit}>
            <div className="fd">
              <label htmlFor="c-name">Full Name</label>
              <input id="c-name" name="name" type="text" autoComplete="name" required maxLength={100} value={form.name} onChange={onChange} />
            </div>
            <div className="fd">
              <label htmlFor="c-mail">Email Address</label>
              <input id="c-mail" name="email" type="email" autoComplete="email" required value={form.email} onChange={onChange} />
            </div>
            <div className="fd wide">
              <label htmlFor="c-sub">Subject</label>
              <input id="c-sub" name="subject" type="text" required maxLength={200} value={form.subject} onChange={onChange} />
            </div>
            <div className="fd wide">
              <label htmlFor="c-msg">Message</label>
              <textarea id="c-msg" name="message" rows={2} required maxLength={5000} value={form.message} onChange={onChange} />
            </div>
            <div className="form-foot">
              <button ref={submitRef} type="submit" data-mag="" className="btn btn-ink" disabled={sending}>
                {sending ? 'Sending…' : status.kind === 'sent' ? 'Message sent!' : 'Send Message'}
              </button>
              <p role="status" className="status" data-show={status.text ? '' : undefined} data-error={status.kind === 'error' ? '' : undefined}>
                {status.text}
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
