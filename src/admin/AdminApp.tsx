import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import type { GuestWish } from '@/lib/guestWishes';
import { devMockActive } from '@/lib/supabaseConfig';
import { formatMobile } from '@/utils/mobile';
import { weddingData } from '@/data/weddingData';
import {
  adminConfigured,
  currentState,
  deleteWish,
  formatDate,
  linkError,
  listWishes,
  sendPasswordReset,
  setPassword,
  signIn,
  signOut,
  toCsv,
  type AdminState,
} from './adminApi';
import './admin.css';

type Sort = 'newest' | 'oldest' | 'name';

export function AdminApp() {
  const [state, setState] = useState<AdminState | 'loading'>('loading');
  const [fatal, setFatal] = useState<string | null>(null);

  const refreshState = useCallback(async () => {
    try {
      setState(await currentState());
    } catch {
      setFatal('Could not reach the database. Check your connection and refresh.');
    }
  }, []);

  useEffect(() => {
    if (adminConfigured) void refreshState();
  }, [refreshState]);

  return (
    <div className="adm">
      <header className="adm__top">
        <div>
          <p className="adm__eyebrow">{weddingData.couple.familyNames}</p>
          <h1 className="adm__title">Guest Wishes</h1>
        </div>
        {state === 'admin' || state === 'not-admin' || state === 'set-password' ? (
          <button
            className="adm-btn adm-btn--ghost"
            onClick={async () => {
              await signOut();
              setState('signed-out');
            }}
          >
            Sign out
          </button>
        ) : null}
      </header>

      {devMockActive && (
        <p className="adm__notice">Development preview: showing entries saved in this browser. Sign in with any email and the password “dev”.</p>
      )}

      {!adminConfigured ? (
        <section className="adm-card adm-card--narrow">
          <h2>Not connected yet</h2>
          <p>Add the Supabase keys to the site’s environment (see supabase/README.md) and redeploy.</p>
        </section>
      ) : fatal ? (
        <section className="adm-card adm-card--narrow" role="alert">
          <p>{fatal}</p>
        </section>
      ) : state === 'loading' ? (
        <p className="adm__muted">Loading…</p>
      ) : state === 'signed-out' ? (
        <Login onDone={refreshState} />
      ) : state === 'set-password' ? (
        <SetPassword onDone={refreshState} />
      ) : state === 'not-admin' ? (
        <section className="adm-card adm-card--narrow" role="alert">
          <h2>No access</h2>
          <p>This account is signed in but isn’t on the admin list. Ask the site owner to add it (supabase/README.md, step 4).</p>
        </section>
      ) : (
        <Dashboard />
      )}
    </div>
  );
}

function Login({ onDone }: { onDone: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(linkError);
  const [info, setInfo] = useState<string | null>(null);

  async function forgot() {
    if (!email.trim()) return setError('Enter your email above first, then tap “Forgot password?”.');
    setBusy(true);
    setError(null);
    try {
      await sendPasswordReset(email.trim());
      setInfo('If that email is an admin account, a link to choose a new password is on its way. Open it on this device.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send the email. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      await signIn(email.trim(), password);
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="adm-card adm-card--narrow adm-login" onSubmit={submit}>
      <h2>Admin sign in</h2>
      <label htmlFor="adm-email">Email</label>
      <input id="adm-email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
      <label htmlFor="adm-password">Password</label>
      <input
        id="adm-password"
        type="password"
        autoComplete="current-password"
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <p className="adm__error" role="alert">
        {error}
      </p>
      {info && <p className="adm__muted">{info}</p>}
      <button className="adm-btn adm-btn--primary" disabled={busy}>
        {busy ? 'Please wait…' : 'Sign in'}
      </button>
      <button type="button" className="adm-btn adm-btn--link" onClick={() => void forgot()} disabled={busy}>
        Forgot password?
      </button>
    </form>
  );
}

/** After an invitation or password-reset link: choose the password used to sign in from now on. */
function SetPassword({ onDone }: { onDone: () => void }) {
  const [password, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (password.length < 8) return setError('Use at least 8 characters.');
    if (password !== confirm) return setError('The two passwords don’t match.');
    setBusy(true);
    setError(null);
    try {
      await setPassword(password);
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the password. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="adm-card adm-card--narrow adm-login" onSubmit={submit}>
      <h2>Choose your password</h2>
      <p className="adm__muted">You’ll use your email and this password to sign in from now on.</p>
      <label htmlFor="adm-new-password">New password</label>
      <input
        id="adm-new-password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
        value={password}
        onChange={(e) => setPw(e.target.value)}
      />
      <label htmlFor="adm-confirm-password">Confirm password</label>
      <input
        id="adm-confirm-password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
      />
      <p className="adm__error" role="alert">
        {error}
      </p>
      <button className="adm-btn adm-btn--primary" disabled={busy}>
        {busy ? 'Saving…' : 'Save password'}
      </button>
    </form>
  );
}

function Dashboard() {
  const [rows, setRows] = useState<GuestWish[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<Sort>('newest');
  const [messagesOnly, setMessagesOnly] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setRows(await listWishes());
    } catch {
      setError('Could not load guest wishes. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const visible = useMemo(() => {
    if (!rows) return [];
    const q = query.trim().toLowerCase();
    const qDigits = q.replace(/\D/g, '');
    const out = rows.filter((r) => {
      if (messagesOnly && !r.message) return false;
      if (!q) return true;
      return (
        r.full_name.toLowerCase().includes(q) ||
        (r.message ?? '').toLowerCase().includes(q) ||
        (qDigits.length >= 3 && r.mobile.includes(qDigits))
      );
    });
    out.sort((a, b) =>
      sort === 'name'
        ? a.full_name.localeCompare(b.full_name)
        : sort === 'oldest'
          ? a.created_at.localeCompare(b.created_at)
          : b.created_at.localeCompare(a.created_at),
    );
    return out;
  }, [rows, query, sort, messagesOnly]);

  const withMessage = rows?.filter((r) => r.message).length ?? 0;

  function exportCsv() {
    if (!rows) return;
    const blob = new Blob([toCsv(visible)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `guest-wishes-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function remove(id: string) {
    try {
      await deleteWish(id);
      setRows((r) => r?.filter((x) => x.id !== id) ?? null);
    } catch {
      setError('Could not delete that entry. Please try again.');
    } finally {
      setConfirmId(null);
    }
  }

  return (
    <main>
      <section className="adm-stats" aria-label="Summary">
        <div className="adm-stat">
          <span className="adm-stat__num">{rows?.length ?? '–'}</span>
          <span className="adm-stat__label">Guests</span>
        </div>
        <div className="adm-stat">
          <span className="adm-stat__num">{rows ? withMessage : '–'}</span>
          <span className="adm-stat__label">With a message</span>
        </div>
        <div className="adm-stat">
          <span className="adm-stat__num adm-stat__num--small">{rows?.[0] ? formatDate(rows[0].created_at) : '–'}</span>
          <span className="adm-stat__label">Latest note</span>
        </div>
      </section>

      <section className="adm-toolbar" aria-label="Filters">
        <input
          className="adm-search"
          type="search"
          placeholder="Search name, mobile or message"
          aria-label="Search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="name">Name A–Z</option>
        </select>
        <label className="adm-check">
          <input type="checkbox" checked={messagesOnly} onChange={(e) => setMessagesOnly(e.target.checked)} />
          With message only
        </label>
        <div className="adm-toolbar__actions">
          <button className="adm-btn adm-btn--ghost" onClick={() => void load()} disabled={loading}>
            {loading ? 'Refreshing…' : 'Refresh'}
          </button>
          <button className="adm-btn adm-btn--primary" onClick={exportCsv} disabled={!visible.length}>
            Export CSV
          </button>
        </div>
      </section>

      {error && (
        <p className="adm__error" role="alert">
          {error}
        </p>
      )}

      {rows === null ? (
        <p className="adm__muted">Loading guest wishes…</p>
      ) : visible.length === 0 ? (
        <p className="adm__muted">{rows.length ? 'No entries match your search.' : 'No guest wishes yet.'}</p>
      ) : (
        <>
          <p className="adm__muted adm__count">
            Showing {visible.length} of {rows.length}
          </p>
          <ul className="adm-list">
            {visible.map((r) => (
              <li key={r.id} className="adm-card adm-entry">
                <div className="adm-entry__head">
                  <div>
                    <h3 className="adm-entry__name">{r.full_name}</h3>
                    <a className="adm-entry__mobile" href={`tel:${r.mobile}`}>
                      {formatMobile(r.mobile)}
                    </a>
                  </div>
                  <time className="adm-entry__date" dateTime={r.created_at}>
                    {formatDate(r.created_at)}
                  </time>
                </div>
                {r.message ? <p className="adm-entry__message">{r.message}</p> : <p className="adm-entry__none">No message</p>}
                <div className="adm-entry__actions">
                  {confirmId === r.id ? (
                    <>
                      <span className="adm-entry__confirm">Delete this entry permanently?</span>
                      <button className="adm-btn adm-btn--danger" onClick={() => void remove(r.id)}>
                        Yes, delete
                      </button>
                      <button className="adm-btn adm-btn--ghost" onClick={() => setConfirmId(null)}>
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button className="adm-btn adm-btn--link" onClick={() => setConfirmId(r.id)}>
                      Delete
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
