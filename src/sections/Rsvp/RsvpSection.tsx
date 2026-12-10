import { useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, MotionConfig, motion, type Variants } from 'framer-motion';
import { OrnamentDivider } from '@/components/common/OrnamentDivider';
import { FloralSpray } from '@/components/decor/FloralSpray';
import { weddingData } from '@/data/weddingData';
import { normalizeMobile } from '@/utils/mobile';
import { submitGuestWish, WishError, type SubmitResult } from '@/lib/guestWishes';
import { wishesPreviewMode } from '@/lib/supabaseConfig';
import './Rsvp.css';

const content = weddingData.rsvp;
const MESSAGE_MAX = 1000;
const EASE = [0.22, 1, 0.36, 1] as const;

const list: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.12 } } };
const item: Variants = {
  hidden: { opacity: 0, y: 14, filter: 'blur(4px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.8, ease: EASE } },
};

type Field = 'name' | 'mobile' | 'message';
type Errors = Partial<Record<Field, string>>;

function validate(name: string, mobile: string, message: string): Errors {
  const e: Errors = {};
  const n = name.trim().replace(/\s+/g, ' ');
  if (!n) e.name = 'Please enter your full name.';
  else if (n.length < 2) e.name = 'Please enter your full name.';
  else if (n.length > 80) e.name = 'Please keep your name under 80 characters.';
  if (!mobile.trim()) e.mobile = 'Please enter your mobile number.';
  else if (!normalizeMobile(mobile))
    e.mobile = 'Please enter a valid mobile number, e.g. 98765 43210 (or +country code if outside India).';
  if (message.length > MESSAGE_MAX) e.message = `Please keep your message under ${MESSAGE_MAX} characters.`;
  return e;
}

/** "A Note for the Couple": guest name, mobile number and an optional personal message. */
export function RsvpSection() {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot: real guests never see or fill this
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ kind: SubmitResult; name: string } | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const refs = {
    name: useRef<HTMLInputElement>(null),
    mobile: useRef<HTMLInputElement>(null),
    message: useRef<HTMLTextAreaElement>(null),
  };

  const errors = validate(name, mobile, message);
  const show = (f: Field) => (touched[f] ? errors[f] : undefined);

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    if (sending) return;
    setTouched({ name: true, mobile: true, message: true });
    setServerError(null);
    const first = (['name', 'mobile', 'message'] as const).find((f) => errors[f]);
    if (first) {
      refs[first].current?.focus();
      return;
    }
    const cleanName = name.trim().replace(/\s+/g, ' ');
    if (website) {
      // likely a bot: pretend it worked, store nothing
      setResult({ kind: 'created', name: cleanName });
      return;
    }
    setSending(true);
    try {
      const kind = await submitGuestWish(cleanName, mobile, message.trim());
      setResult({ kind, name: cleanName });
    } catch (err) {
      const code = err instanceof WishError ? err.code : 'network';
      if (code === 'invalid_mobile') {
        setServerError('That mobile number doesn’t look right. Please check it and try again.');
        refs.mobile.current?.focus();
      } else if (code === 'invalid_name') {
        setServerError('Please check your name and try again.');
        refs.name.current?.focus();
      } else if (code === 'invalid_message') {
        setServerError(`Please keep your message under ${MESSAGE_MAX} characters.`);
      } else if (code === 'unavailable' && wishesPreviewMode) {
        setServerError('This browser is blocking storage, so the preview could not save your note.');
      } else if (code === 'unavailable') {
        setServerError('We couldn’t send your wishes just now. Please try again a little later.');
      } else {
        setServerError('We couldn’t send your wishes just now. Please check your connection and try again.');
      }
    } finally {
      setSending(false);
    }
  }

  const describedBy = (f: Field, extra?: string) =>
    [show(f) ? `rsvp-${f}-error` : null, extra].filter(Boolean).join(' ') || undefined;

  return (
    <MotionConfig reducedMotion="user">
      <section id="rsvp" className="rsvp" aria-labelledby="rsvp-heading">
        <motion.header className="rsvp__header" variants={list} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.5 }}>
          <motion.p variants={item} className="rsvp__eyebrow">
            {content.eyebrow}
          </motion.p>
          <motion.h2 variants={item} id="rsvp-heading" className="rsvp__title">
            {content.heading}
          </motion.h2>
          <motion.div variants={item}>
            <OrnamentDivider className="rsvp__divider" />
          </motion.div>
          <motion.p variants={item} className="rsvp__intro">
            {content.description}
          </motion.p>
        </motion.header>

        <motion.div
          className="rsvp__card"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 1, ease: EASE }}
        >
          <FloralSpray position="tl" variant="rose" size={96} className="rsvp__spray" />
          <FloralSpray position="br" variant="jasmine" size={96} className="rsvp__spray" />

          <AnimatePresence mode="wait" initial={false}>
            {result ? (
              <motion.div
                key="thanks"
                className="rsvp__thanks"
                role="status"
                initial={{ opacity: 0, scale: 0.96, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.8, ease: EASE }}
              >
                <svg className="rsvp__thanks-lotus" viewBox="0 0 48 22" aria-hidden="true">
                  <g fill="#f3dea3" stroke="#b88632" strokeWidth="0.7">
                    <path d="M24 2C27.5 6 28 11 24 16C20 11 20.5 6 24 2Z" />
                    <path d="M24 16C21 11.5 16.5 8.5 11 8C13 12.5 17.5 15.5 24 16Z" />
                    <path d="M24 16C27 11.5 31.5 8.5 37 8C35 12.5 30.5 15.5 24 16Z" />
                    <path d="M24 16C18 14 10 13.5 4 15C9.5 17.8 17 18 24 16Z" />
                    <path d="M24 16C30 14 38 13.5 44 15C38.5 17.8 31 18 24 16Z" />
                  </g>
                  <path d="M8 20H40" stroke="#b88632" strokeWidth="0.8" strokeLinecap="round" />
                </svg>
                <h3 ref={(el) => el?.focus({ preventScroll: true })} tabIndex={-1} className="rsvp__thanks-title">
                  Thank you, {result.name}!
                </h3>
                {wishesPreviewMode ? (
                  <p className="rsvp__thanks-text">
                    {result.kind === 'created'
                      ? 'Preview only: your note was saved in this browser and has not been sent to the couple yet.'
                      : 'Preview only: this browser already has a note from this mobile number. Nothing has been sent to the couple yet.'}
                  </p>
                ) : result.kind === 'created' ? (
                  <p className="rsvp__thanks-text">
                    Your wishes have reached {content.coupleShortNames}. Your love and blessings mean so much to us.
                  </p>
                ) : (
                  <p className="rsvp__thanks-text">
                    We have already received your wishes from this mobile number. Your love has reached{' '}
                    {content.coupleShortNames}, thank you!
                  </p>
                )}
                <OrnamentDivider className="rsvp__divider" />
              </motion.div>
            ) : (
              <motion.form
                key="form"
                className="rsvp__form"
                noValidate
                onSubmit={onSubmit}
                exit={{ opacity: 0, y: -8, transition: { duration: 0.35 } }}
                aria-describedby="rsvp-privacy"
              >
                {wishesPreviewMode && (
                  <p className="rsvp__dev-note" role="note">
                    Development preview: entries are saved in this browser only until Supabase is connected.
                  </p>
                )}

                <div className={`rsvp__field ${show('name') ? 'is-invalid' : ''}`}>
                  <label htmlFor="rsvp-name">
                    Your Full Name <span className="rsvp__req" aria-hidden="true">*</span>
                  </label>
                  <input
                    ref={refs.name}
                    id="rsvp-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    maxLength={80}
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                    aria-invalid={Boolean(show('name'))}
                    aria-describedby={describedBy('name')}
                  />
                  {show('name') && (
                    <p id="rsvp-name-error" className="rsvp__error">
                      {show('name')}
                    </p>
                  )}
                </div>

                <div className={`rsvp__field ${show('mobile') ? 'is-invalid' : ''}`}>
                  <label htmlFor="rsvp-mobile">
                    Mobile Number <span className="rsvp__req" aria-hidden="true">*</span>
                  </label>
                  <input
                    ref={refs.mobile}
                    id="rsvp-mobile"
                    name="mobile"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    maxLength={20}
                    required
                    placeholder="98765 43210"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    onBlur={() => setTouched((t) => ({ ...t, mobile: true }))}
                    aria-invalid={Boolean(show('mobile'))}
                    aria-describedby={describedBy('mobile', 'rsvp-mobile-hint')}
                  />
                  <p id="rsvp-mobile-hint" className="rsvp__hint">
                    One note per mobile number. Outside India? Start with your country code (+).
                  </p>
                  {show('mobile') && (
                    <p id="rsvp-mobile-error" className="rsvp__error">
                      {show('mobile')}
                    </p>
                  )}
                </div>

                <div className={`rsvp__field ${show('message') ? 'is-invalid' : ''}`}>
                  <label htmlFor="rsvp-message">
                    {content.messageLabel} <span className="rsvp__optional">(optional)</span>
                  </label>
                  <textarea
                    ref={refs.message}
                    id="rsvp-message"
                    name="message"
                    rows={5}
                    maxLength={MESSAGE_MAX}
                    placeholder={content.messagePlaceholder}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onBlur={() => setTouched((t) => ({ ...t, message: true }))}
                    aria-invalid={Boolean(show('message'))}
                    aria-describedby={describedBy('message', 'rsvp-message-count')}
                  />
                  <p id="rsvp-message-count" className="rsvp__count" aria-live="polite">
                    {message.length > MESSAGE_MAX - 100 ? `${MESSAGE_MAX - message.length} characters left` : ''}
                  </p>
                  {show('message') && (
                    <p id="rsvp-message-error" className="rsvp__error">
                      {show('message')}
                    </p>
                  )}
                </div>

                {/* honeypot */}
                <div className="rsvp__hp" aria-hidden="true">
                  <label htmlFor="rsvp-website">Website</label>
                  <input
                    id="rsvp-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>

                <p className="rsvp__server-error" role="alert">
                  {serverError}
                </p>

                <button type="submit" className="rsvp__submit" disabled={sending} aria-busy={sending}>
                  {sending ? 'Sending…' : content.submitLabel}
                </button>

                <p id="rsvp-privacy" className="rsvp__privacy">
                  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                    <path
                      d="M8 1.5 13 3.5V7.6C13 10.8 10.9 13.4 8 14.5 5.1 13.4 3 10.8 3 7.6V3.5Z"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.2"
                    />
                    <path d="M5.8 8 7.4 9.6 10.4 6.4" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                  </svg>
                  <span>{content.privacyNote}</span>
                </p>
              </motion.form>
            )}
          </AnimatePresence>
        </motion.div>
      </section>
    </MotionConfig>
  );
}
