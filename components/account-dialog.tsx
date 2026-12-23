"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { authErrorMessage } from "@/lib/auth-errors";
import { supabase } from "@/lib/supabase";
import { useEntries } from "./entries-provider";
import { Field } from "./field";
import { XIcon } from "./icons";
import { useToast } from "./toast";

export function AccountDialog({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const showToast = useToast();
  const { session } = useEntries();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [working, setWorking] = useState(false);
  const signingIn = mode === "signin";

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  async function authenticate(event: FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    setWorking(true);
    setMessage("");
    const credentials = { email: email.trim(), password };
    const { data, error } = signingIn
      ? await supabase.auth.signInWithPassword(credentials)
      : await supabase.auth.signUp(credentials);
    setWorking(false);
    if (error) return setMessage(authErrorMessage(error));
    if (!data.session) return setMessage("Quase lá. Confirme o cadastro pelo link enviado ao seu e-mail.");
    showToast({ message: "Você entrou na sua conta." });
    onClose();
  }

  async function signOut() {
    if (!supabase) return;
    setWorking(true);
    // "local" encerra só este aparelho; o padrão derrubaria o login em todos.
    const { error } = await supabase.auth.signOut({ scope: "local" });
    setWorking(false);
    if (error) return setMessage(authErrorMessage(error));
    showToast({ message: "Você saiu da conta." });
    onClose();
  }

  const title = session ? "Sua conta" : signingIn ? "Entrar" : "Criar conta";

  return (
    <dialog
      ref={dialog}
      aria-labelledby="account-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-surface text-ink"
    >
      <div className="p-6">
        <div className="flex items-center justify-between">
          <h2 id="account-title" className="text-xl font-semibold">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="-mr-2.5 grid h-11 w-11 place-items-center rounded-lg text-muted hover:text-ink"
          >
            <XIcon className="h-5 w-5" />
          </button>
        </div>

        {session ? (
          <>
            <p className="mt-2 text-muted">
              Lançamentos sincronizados com <span className="break-all text-ink">{session.user.email}</span>.
            </p>
            {message && <p role="alert" className="mt-4 text-danger">{message}</p>}
            <button type="button" onClick={signOut} disabled={working} className="button button-quiet mt-6 w-full">
              {working ? "Saindo…" : "Sair"}
            </button>
          </>
        ) : (
          <>
            <p className="mt-2 text-muted">Com a conta, seus lançamentos aparecem em qualquer aparelho.</p>
            <form onSubmit={authenticate} className="mt-5 grid gap-4">
              <Field label="E-mail" type="email" autoComplete="email" value={email} onChange={setEmail} required />
              <Field
                label="Senha"
                type="password"
                autoComplete={signingIn ? "current-password" : "new-password"}
                minLength={6}
                value={password}
                onChange={setPassword}
                required
              />
              {message && <p role="alert">{message}</p>}
              <button disabled={working} className="button w-full">
                {working ? "Aguarde…" : title}
              </button>
            </form>
            <button
              type="button"
              onClick={() => {
                setMode(signingIn ? "signup" : "signin");
                setMessage("");
              }}
              className="mt-2 min-h-11 w-full font-medium text-muted hover:text-ink"
            >
              {signingIn ? "Ainda não tenho conta" : "Já tenho conta"}
            </button>
          </>
        )}
      </div>
    </dialog>
  );
}
