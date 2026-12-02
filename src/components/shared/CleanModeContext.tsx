"use client";

import { createContext, Suspense, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CLEAN_MODE_STORAGE_KEY, resolveCleanModeState } from "@/lib/clean-mode";
import { resolveBrandForHost } from "@/lib/domain-routing";

const CleanModeContext = createContext<boolean>(false);

export function useCleanMode(): boolean {
  return useContext(CleanModeContext);
}

function CleanModeSync({ onChange }: { onChange: (val: boolean) => void }) {
  const searchParams = useSearchParams();
  const cleanParam = searchParams.get("clean");

  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = window.sessionStorage.getItem(CLEAN_MODE_STORAGE_KEY);
    } catch {
      stored = null;
    }

    const { isClean, nextStorageAction } = resolveCleanModeState(cleanParam, stored);

    try {
      if (nextStorageAction === "set") {
        window.sessionStorage.setItem(CLEAN_MODE_STORAGE_KEY, "1");
      } else if (nextStorageAction === "remove") {
        window.sessionStorage.removeItem(CLEAN_MODE_STORAGE_KEY);
      }
    } catch {
      // Ignore sessionStorage restrictions in private browsing modes
    }

    onChange(isClean);
  }, [cleanParam, onChange]);

  return null;
}

export function CleanModeProvider({ children }: { children: React.ReactNode }) {
  const [isClean, setIsClean] = useState(false);

  return (
    <CleanModeContext.Provider value={isClean}>
      <Suspense fallback={null}>
        <CleanModeSync onChange={setIsClean} />
      </Suspense>
      {children}
    </CleanModeContext.Provider>
  );
}

function useIsBrandDomain(): boolean {
  const [isBrandDomain, setIsBrandDomain] = useState(false);

  useEffect(() => {
    try {
      if (resolveBrandForHost(window.location.hostname) !== null) {
        setIsBrandDomain(true);
      }
    } catch {
      // ignore host resolution errors
    }
  }, []);

  return isBrandDomain;
}

export function DemoModeBadge({
  isMock,
  isDark,
}: {
  isMock: boolean;
  isDark: boolean;
}) {
  const isClean = useCleanMode();
  const isBrandDomain = useIsBrandDomain();
  if (!isMock || isClean || isBrandDomain) return null;

  return (
    <span
      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase ${
        isDark
          ? "bg-[#D4AF37]/15 text-[#E7C967]"
          : "bg-[#B88450]/15 text-[#8D5D2E]"
      }`}
    >
      Demo Mode
    </span>
  );
}

export function SwitchTrackLink() {
  const isClean = useCleanMode();
  const isBrandDomain = useIsBrandDomain();

  if (isClean || isBrandDomain) return null;

  return (
    <Link
      href="/"
      className="underline decoration-dotted underline-offset-4 hover:opacity-100"
    >
      Switch Track
    </Link>
  );
}
