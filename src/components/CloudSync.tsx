"use client";

import type { SupabaseClient, User } from "@supabase/supabase-js";
import { useCallback, useEffect, useRef, useState } from "react";
import { readProgressByLocale, type ProgressByLocale } from "@/lib/backup";
import { emptyProgress, needsProgressChoice, sameProgress } from "@/lib/cloudProgress";
import { retryTransientRequest } from "@/lib/cloudRetry";
import { SUPPORTED_LOCALES } from "@/lib/locale";
import type { Messages } from "@/lib/messages";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

type SyncStatus = "guest" | "checking" | "synced" | "saving" | "conflict" | "error";
interface RemoteProgress {
  revision: number;
  progress: ProgressByLocale | null;
}

function progressSummary(progress: ProgressByLocale): string {
  return SUPPORTED_LOCALES.map((locale) => `${progress[locale].completedSessions} ${locale.toUpperCase()}`).join(" · ");
}

async function readRemote(client: SupabaseClient, userId: string, isCurrent: () => boolean): Promise<RemoteProgress> {
  const { data, error } = await retryTransientRequest(
    () => client.from("yasmintype_progress").select("revision, progress").eq("user_id", userId).maybeSingle(),
    isCurrent,
  );
  if (error) throw error;
  if (!data) return { revision: 0, progress: null };
  const revision: unknown = data.revision;
  const progress: unknown = data.progress;
  if (typeof revision !== "number" || !Number.isSafeInteger(revision) || revision < 1) {
    throw new Error("Invalid account progress");
  }
  return { revision, progress: readProgressByLocale(progress) };
}

export function CloudSync({
  progress,
  ready,
  onReplace,
  messages: t,
}: {
  progress: ProgressByLocale;
  ready: boolean;
  onReplace: (progress: ProgressByLocale) => void;
  messages: Messages;
}) {
  const [client, setClient] = useState<SupabaseClient | null>(null);
  const [configError, setConfigError] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [email, setEmail] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [authMessage, setAuthMessage] = useState<"email" | "error" | null>(null);
  const [status, setStatus] = useState<SyncStatus>("guest");
  const [remote, setRemote] = useState<RemoteProgress | null>(null);
  const [retry, setRetry] = useState(0);
  const [baseline, setBaseline] = useState<ProgressByLocale | null>(null);
  const progressRef = useRef(progress);
  const revision = useRef(0);
  const generation = useRef(0);
  const authUserId = useRef<string | null>(null);
  const userId = user?.id ?? null;

  useEffect(() => { progressRef.current = progress; }, [progress]);

  useEffect(() => {
    if (!supabaseUrl || !supabaseKey) return;
    let subscription: { unsubscribe: () => void } | undefined;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const callback = new URL(window.location.href);
        const hasAuthCallback = callback.searchParams.has("code") || callback.searchParams.has("error") ||
          new URLSearchParams(callback.hash.slice(1)).has("error");
        const { createClient } = await import("@supabase/supabase-js");
        if (cancelled) return;
        const instance = createClient(supabaseUrl, supabaseKey, { auth: { flowType: "pkce" } });
        setClient(instance);
        subscription = instance.auth.onAuthStateChange((event, session) => {
          const nextUser = session?.user ?? null;
          if (event === "INITIAL_SESSION" && !nextUser && hasAuthCallback) setAuthMessage("error");
          if (authUserId.current !== (nextUser?.id ?? null)) {
            authUserId.current = nextUser?.id ?? null;
            setBaseline(null);
            setRemote(null);
            setStatus(nextUser ? "checking" : "guest");
          }
          setUser(nextUser);
          setAuthReady(true);
        }).data.subscription;
      } catch {
        if (!cancelled) setConfigError(true);
      }
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      subscription?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!client || !userId || !ready) return;
    const currentGeneration = ++generation.current;
    const isCurrent = () => generation.current === currentGeneration && authUserId.current === userId;
    const timer = window.setTimeout(async () => {
      setStatus("checking");
      try {
        const account = await readRemote(client, userId, isCurrent);
        if (!isCurrent()) return;
        const local = progressRef.current;
        revision.current = account.revision;
        if (needsProgressChoice(local, account.progress)) {
          setRemote(account);
          setStatus("conflict");
          return;
        }
        const selected = account.progress ?? local;
        setBaseline(selected);
        if (!sameProgress(local, selected)) onReplace(selected);
        setStatus("synced");
      } catch {
        if (isCurrent()) setStatus("error");
      }
    }, 0);
    return () => {
      window.clearTimeout(timer);
      generation.current += 1;
    };
  }, [client, userId, ready, onReplace, retry]);

  const save = useCallback(async (snapshot: ProgressByLocale, expected: number) => {
    if (!client || !userId) return;
    const currentGeneration = generation.current;
    const isCurrent = () => generation.current === currentGeneration && authUserId.current === userId;
    setStatus("saving");
    try {
      const { data, error } = await retryTransientRequest(
        () => client.rpc("save_yasmintype_progress", {
          p_progress: snapshot,
          p_expected_revision: expected,
        }),
        isCurrent,
      );
      if (error) throw error;
      if (!isCurrent()) return;
      if (!Array.isArray(data)) throw new Error("Invalid save response");
      if (data.length === 0) {
        const account = await readRemote(client, userId, isCurrent);
        if (!isCurrent()) return;
        setRemote(account);
        setStatus("conflict");
        return;
      }
      const savedRevision: unknown = data[0]?.revision;
      if (data.length !== 1 || typeof savedRevision !== "number" ||
        !Number.isSafeInteger(savedRevision) || savedRevision !== expected + 1) {
        throw new Error("Invalid saved revision");
      }
      revision.current = savedRevision;
      setBaseline(snapshot);
      setRemote(null);
      setStatus("synced");
    } catch {
      if (isCurrent()) setStatus("error");
    }
  }, [client, userId]);

  useEffect(() => {
    if (!userId || status !== "synced" || !baseline || sameProgress(progress, baseline)) return;
    const timer = window.setTimeout(() => void save(progress, revision.current), 500);
    return () => window.clearTimeout(timer);
  }, [baseline, progress, save, status, userId]);

  const chooseAccount = useCallback(async () => {
    if (!client || !userId) return;
    const currentGeneration = generation.current;
    const isCurrent = () => generation.current === currentGeneration && authUserId.current === userId;
    setStatus("checking");
    try {
      const account = await readRemote(client, userId, isCurrent);
      if (!isCurrent()) return;
      const selected = account.progress ?? emptyProgress();
      revision.current = account.revision;
      setBaseline(selected);
      onReplace(selected);
      setRemote(null);
      setStatus("synced");
    } catch {
      if (isCurrent()) setStatus("error");
    }
  }, [client, onReplace, userId]);

  const signIn = useCallback(async (provider: "email" | "google") => {
    if (!client) return;
    setAuthBusy(true);
    setAuthMessage(null);
    try {
      const redirectTo = `${window.location.origin}${window.location.pathname}`;
      const result = provider === "email"
        ? await client.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo } })
        : await client.auth.signInWithOAuth({ provider: "google", options: { redirectTo } });
      if (result.error) throw result.error;
      if (provider === "email") setAuthMessage("email");
    } catch {
      setAuthMessage("error");
    } finally {
      setAuthBusy(false);
    }
  }, [client, email]);

  const signOut = useCallback(async () => {
    if (!client) return;
    const unsynced = status !== "synced" || !baseline || !sameProgress(progressRef.current, baseline);
    if (unsynced && !window.confirm(t.cloudSignOutUnsynced)) return;
    setAuthBusy(true);
    setAuthMessage(null);
    try {
      const { error } = await client.auth.signOut({ scope: "local" });
      if (error) throw error;
    } catch {
      setAuthMessage("error");
    } finally {
      setAuthBusy(false);
    }
  }, [baseline, client, status, t.cloudSignOutUnsynced]);

  return (
    <section className="cloud-section" aria-labelledby="cloud-heading">
      <div>
        <h2 id="cloud-heading">{t.cloudTitle}</h2>
        <p>{t.cloudDescription}</p>
      </div>
      {!supabaseUrl || !supabaseKey ? (
        <p>{t.cloudNotConfigured}</p>
      ) : configError ? (
        <p role="alert">{t.cloudConfigError}</p>
      ) : !client || !authReady ? (
        <p role="status">{t.cloudConnecting}</p>
      ) : user ? (
        <>
          <div className="cloud-account">
            <span>{t.cloudSignedIn(user.email ?? t.cloudAccount)}</span>
            <button type="button" className="secondary-button" disabled={authBusy || status === "saving" || status === "checking"} onClick={() => void signOut()}>{t.cloudSignOut}</button>
          </div>
          <p role={status === "error" ? "alert" : "status"}>
            {status === "checking" ? t.cloudChecking :
              status === "saving" ? t.cloudSaving :
                status === "synced" ? baseline && !sameProgress(progress, baseline) ? t.cloudPending : t.cloudSynced :
                  status === "error" ? t.cloudError :
                    status === "conflict" ? t.cloudConflict : t.cloudConnecting}
          </p>
          {status === "error" && (
            <button type="button" className="secondary-button" onClick={() => { setStatus("checking"); setRetry((value) => value + 1); }}>{t.cloudRetry}</button>
          )}
          {status === "conflict" && remote && (
            <div className="cloud-conflict">
              <p>{t.cloudConflictDetail}</p>
              <p>{t.cloudDeviceSummary(progressSummary(progress))}</p>
              <p>{remote.progress
                ? t.cloudAccountSummary(progressSummary(remote.progress))
                : t.cloudAccountEmpty}</p>
              <div className="backup-actions">
                <button type="button" className="primary-button" onClick={() => void save(progressRef.current, remote.revision)}>{t.cloudUseDevice}</button>
                <button type="button" className="secondary-button" onClick={() => void chooseAccount()}>{remote.progress ? t.cloudUseAccount : t.cloudStartFresh}</button>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="cloud-login">
          <form onSubmit={(event) => { event.preventDefault(); void signIn("email"); }}>
            <label htmlFor="cloud-email">{t.cloudEmail}</label>
            <input id="cloud-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.currentTarget.value)} />
            <button className="secondary-button" type="submit" disabled={authBusy}>{t.cloudEmailButton}</button>
          </form>
          <button type="button" className="secondary-button" disabled={authBusy} onClick={() => void signIn("google")}>{t.cloudGoogle}</button>
          <p>{t.cloudEmailHint}</p>
        </div>
      )}
      {authMessage && <p role={authMessage === "error" ? "alert" : "status"}>{authMessage === "email" ? t.cloudCheckEmail : t.cloudAuthError}</p>}
    </section>
  );
}
