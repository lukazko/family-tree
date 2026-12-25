# Rodokmen – pokyny pro AI

Webová aplikace pro zobrazení, úpravu a uložení rodokmenu. Běží celá v prohlížeči (bez serveru), nasazení na GitHub Pages.
Jazyk komunikace s uživatelem a dokumentace: **česky**. Kód, názvy souborů a commity: anglicky.

## Povinné čtení před prací
- `docs/ai/workflow.md` – pracovní postup a role agentů (závazný)
- `docs/ai/architecture.md` – architektura a bezpečnostní zásady
- `docs/ai/conventions.md` – konvence kódu
- `docs/ai/backlog.md` – co je hotovo a co je na řadě

## Neporušitelná pravidla
1. **Do `main` se nic nezařazuje bez výslovného souhlasu uživatele po jeho vlastním otestování.** Žádný push ani merge do `main` z vlastní iniciativy.
2. Jeden přískok = jedna user story = jedna větev `story/NNN-nazev`. Po dokončení se práce **zastaví** a čeká na uživatele (viz workflow).
3. Do repozitáře nikdy nepatří skutečná rodinná data, hesla ani klíče. Jen smyšlená ukázková data.
4. Aplikace nesmí nikam odesílat uživatelská data (CSP `connect-src 'none'`), žádné cizí skripty ani CDN.
5. Data ze souboru se zobrazují jen jako text, nikdy jako HTML.
6. Po každém přískoku aktualizuj dokumentaci v `docs/ai/` (viz „Údržba dokumentace“ ve workflow).
7. Jediným autorem a kontributorem je uživatel (podle nastavení gitu). Do commitů ani PR se nepřidává `Co-Authored-By`, „Generated with Claude Code“ ani jiná zmínka o AI jako autorovi.

## Agenti (`.claude/agents/`)
`project-manager` (projekťák, hlavní agent session, kontakt uživatele) řídí:
`analyst` → `developer-a` / `developer-b` (implementace a vzájemná recenze) → `tester`.
Projekťák je v `.claude/settings.json` nastaven jako hlavní agent. Podagenti si další podagenty nespouštějí,
všechno orchestruje projekťák. Pokud session běží bez projektáka, chovej se podle `.claude/agents/project-manager.md`.
