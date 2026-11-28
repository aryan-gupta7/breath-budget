import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

/** Single global polite and assertive regions, mounted once (spec 9.2). */
interface Announcer {
  announce: (message: string) => void;
  alert: (message: string) => void;
}
const NBSP = String.fromCharCode(160);
const Ctx = createContext<Announcer>({ announce: () => undefined, alert: () => undefined });
export const useAnnounce = (): Announcer => useContext(Ctx);

export function LiveRegionProvider({ children }: { children: ReactNode }) {
  const [polite, setPolite] = useState('');
  const [assertive, setAssertive] = useState('');
  // toggling a trailing space makes a repeated message announce again
  const announce = useCallback((m: string) => {
    setPolite((p) => (p === m ? `${m}${NBSP}` : m));
  }, []);
  const alert = useCallback((m: string) => {
    setAssertive((p) => (p === m ? `${m}${NBSP}` : m));
  }, []);
  const value = useMemo(() => ({ announce, alert }), [announce, alert]);
  return (
    <Ctx.Provider value={value}>
      {children}
      <div
        className="sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        data-testid="live-polite"
      >
        {polite}
      </div>
      <div className="sr-only" role="alert" aria-live="assertive" aria-atomic="true">
        {assertive}
      </div>
    </Ctx.Provider>
  );
}
