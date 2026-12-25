# Rozhodnutí

Nejnovější nahoře. Formát: datum – téma – kontext – rozhodnutí – důsledky.

## 2026-12-25 – CSP a závislosti kostry aplikace
- **Kontext:** story 001. Přísná CSP se nesnese s vývojovým serverem (Fast Refresh, vkládané styly, WebSocket).
- **Rozhodnutí:** přísná CSP (nově i `form-action 'none'`) platí v buildu, vývojový server má uvolněnou bez cizích původů. Uživatel schválil vývojové závislosti `@vitejs/plugin-react`, `@types/react`, `@types/react-dom`, `@types/node` (jen bude-li potřeba), `eslint`, `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`.
- **Důsledky:** bezpečnost se ověřuje vždy na buildu (`npm run build` + `npm run preview`).

## 2026-12-25 – Projektový manažer jako hlavní agent
- **Kontext:** uživatel chce komunikovat primárně s jedním agentem, který orchestruje ostatní. Podagent nemůže spouštět další podagenty.
- **Rozhodnutí:** `project-manager` běží jako hlavní agent session (`.claude/settings.json` → `"agent"`), smí spouštět jen `analyst`, `developer-a`, `developer-b`, `tester`.
- **Důsledky:** uživatel mluví vždy s projektákem; ten nepíše produkční kód. Funguje od nové session v tomto repozitáři.

## 2026-12-25 – Způsob práce
- **Kontext:** vývoj má být po malých přískocích, s nezávislou kontrolou a s testem uživatelem před zařazením do `main`.
- **Rozhodnutí:** multiagentní postup analytik → vývojář A/B (vzájemná recenze) → tester, zastavení po každé story, merge do `main` jen po výslovném souhlasu. Podrobnosti v `workflow.md`.
- **Důsledky:** pomalejší, ale kontrolované; `main` je vždy uživatelem ověřený stav.

## 2026-12-25 – Čistě klientská aplikace
- **Kontext:** hosting na GitHub Pages, požadavek na zabezpečení dat při přenosu.
- **Rozhodnutí:** žádný backend, data jen v lokálním souboru, šifrovaném heslem; CSP blokuje síťová spojení.
- **Důsledky:** žádný přenos dat po síti; žádná společná úprava více lidmi; zapomenuté heslo = ztráta dat.
