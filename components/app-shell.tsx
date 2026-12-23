"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { isSupabaseConfigured } from "@/lib/supabase";
import { AccountDialog } from "./account-dialog";
import { useEntries } from "./entries-provider";
import { ChartIcon, HomeIcon, UserIcon } from "./icons";

const LINKS = [
  { href: "/", label: "Início", icon: HomeIcon },
  { href: "/relatorios", label: "Relatórios", icon: ChartIcon },
];

const subscribe = () => () => {};

export function AppShell({ children }: { children: React.ReactNode }) {
  // O HTML é gerado no build; mês e data de hoje só existem de verdade no navegador.
  const inBrowser = useSyncExternalStore(subscribe, () => true, () => false);
  const pathname = usePathname();
  const { session } = useEntries();
  const [accountOpen, setAccountOpen] = useState(false);
  const accountLabel = session ? "Conta" : "Entrar";

  return (
    <>
      <header className="border-b border-line bg-surface pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-8 px-4 sm:h-16 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5 text-lg font-semibold whitespace-nowrap">
            <Image src="/icon-192.png" alt="" width={32} height={32} className="rounded-lg" priority />
            Rota Lucro
          </Link>
          <nav aria-label="Principal" className="hidden h-full gap-6 sm:flex">
            {LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className="flex items-center border-b-2 border-transparent pt-0.5 font-medium text-muted hover:text-ink aria-[current=page]:border-profit aria-[current=page]:text-ink"
              >
                {label}
              </Link>
            ))}
          </nav>
          {isSupabaseConfigured ? (
            <button
              type="button"
              onClick={() => setAccountOpen(true)}
              className="ml-auto hidden min-h-11 items-center gap-2 font-medium text-muted hover:text-ink sm:flex"
            >
              <UserIcon className="h-5 w-5" />
              <span className="max-w-60 truncate">{session?.user.email ?? accountLabel}</span>
            </button>
          ) : (
            <p className="ml-auto text-sm text-muted">Salvo no aparelho</p>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-4 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:px-6 sm:pt-8 sm:pb-16">
        {inBrowser ? children : <p className="py-24 text-center text-muted">Carregando seus números…</p>}
      </main>

      <nav
        aria-label="Principal"
        className="fixed inset-x-0 bottom-0 z-40 flex border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] sm:hidden"
      >
        {LINKS.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? "page" : undefined}
            className="flex h-16 flex-1 flex-col items-center justify-center gap-1 text-sm font-medium text-muted aria-[current=page]:text-profit"
          >
            <Icon className="h-6 w-6" />
            {label}
          </Link>
        ))}
        {isSupabaseConfigured && (
          <button
            type="button"
            onClick={() => setAccountOpen(true)}
            className="flex h-16 flex-1 flex-col items-center justify-center gap-1 text-sm font-medium text-muted"
          >
            <UserIcon className="h-6 w-6" />
            {accountLabel}
          </button>
        )}
      </nav>

      {accountOpen && <AccountDialog onClose={() => setAccountOpen(false)} />}
    </>
  );
}
