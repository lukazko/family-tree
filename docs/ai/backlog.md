# Backlog

Stavy: `plánováno` · `rozpracováno` · `čeká na uživatele` · `hotovo` (v `main`).
Pořadí je orientační, analytik může navrhnout změnu. Každá položka se před vývojem rozepíše do `docs/stories/NNN-*.md`.

| # | User story (stručně) | Stav |
|---|---|---|
| 001 | Kostra aplikace a nasazení lokálně: prázdná stránka s CSP, běží `npm run dev`, build prochází | hotovo |
| 002 | Zobrazit ukázkový strom (~100 smyšlených osob) s posunem a přiblížením – ověření knihovny | hotovo |
| 003 | Kliknutím na osobu se otevře detail s údaji a odkazy na příbuzné | čeká na uživatele |
| 011 | Rozvržení zvládne i tři a více partnerů, kruh a řetěz partnerů a opakovanou dvojici (dluh ze 002); dělá se hned po 003, před 004 | plánováno |
| 004 | Otevřít a uložit rodokmen jako (zatím nešifrovaný) JSON soubor, kontrola platnosti | plánováno |
| 005 | Založit nový rodokmen a přidat osobu | plánováno |
| 006 | Upravit a smazat osobu; přidat rodiče / partnera / dítě přímo ve stromu | plánováno |
| 007 | Zašifrovat soubor heslem při uložení a rozšifrovat při otevření | plánováno |
| 008 | Vyhledávání osoby a vycentrování stromu | plánováno |
| 009 | Nasazení na GitHub Pages přes GitHub Actions | plánováno |
| 010 | Tisk / export do PDF, mobilní zobrazení | plánováno |

Poznámka: skutečná rodinná data se začnou zadávat až po story 007 (šifrování).

Dluh ze story 002: rozvržení zatím neumí tři a více partnerů, kruh partnerů, stejnou dvojici dvakrát ani řetěz partnerů, v němž je jeden potomkem druhého (např. muž měl vztah s matkou i s její dcerou; hlásí se jako „vlastní předek“, ač jím nikdo není) (viz `architecture.md`); řeší story 011 před 004.
