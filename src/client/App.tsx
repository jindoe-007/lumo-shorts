import { useCallback, useEffect, useState } from "react";
import type { LegalPageName } from "./components/SiteFooter";
import { CharactersStudio } from "./pages/CharactersStudio";
import { LandingPage } from "./pages/LandingPage";
import { LegalPage } from "./pages/LegalPage";
import { ShortEditorPage } from "./pages/ShortEditorPage";
import { ShortsOverview } from "./pages/ShortsOverview";

const LEGAL_PATHS = new Map<string, LegalPageName>([
  ["/imprint", "imprint"],
  ["/impressum", "imprint"],
  ["/privacy", "privacy"],
  ["/datenschutz", "privacy"],
  ["/terms", "terms"],
  ["/nutzungsbedingungen", "terms"],
  ["/agb", "terms"],
  ["/contact", "contact"],
  ["/kontakt", "contact"],
]);

function cleanPath(raw: string): string {
  return raw.replace(/\/+$/, "") || "/";
}

export function App() {
  const [pathname, setPathname] = useState(() => cleanPath(window.location.pathname));

  useEffect(() => {
    const onPop = () => setPathname(cleanPath(window.location.pathname));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const navigate = useCallback((to: string) => {
    const next = cleanPath(to);
    if (next === pathname) return;
    window.history.pushState(null, "", to);
    setPathname(next);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);

  if (pathname === "/") {
    return <LandingPage onNavigate={navigate} />;
  }

  const legalPage = LEGAL_PATHS.get(pathname);
  if (legalPage) {
    return <LegalPage page={legalPage} onNavigate={navigate} />;
  }

  if (pathname === "/studio/characters") {
    return <CharactersStudio onNavigate={navigate} />;
  }

  if (pathname === "/studio/characters/new") {
    return <CharactersStudio onNavigate={navigate} startNew />;
  }

  const editorMatch = /^\/studio\/editor(?:\/([a-zA-Z0-9_-]{1,70}))?$/.exec(pathname);
  if (editorMatch) {
    return <ShortEditorPage projectId={editorMatch[1]} onNavigate={navigate} />;
  }

  if (pathname === "/studio" || pathname === "/studio/shorts") {
    return <ShortsOverview onNavigate={navigate} />;
  }

  return <LandingPage onNavigate={navigate} />;
}
