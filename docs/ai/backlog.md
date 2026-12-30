# Backlog

Stavy: `plánováno` · `rozpracováno` · `čeká na uživatele` · `hotovo` (v `main`) · `odloženo` (mimo MVP).
Pořadí je orientační, analytik může navrhnout změnu. Každá položka se před vývojem rozepíše do `docs/stories/NNN-*.md`.

| # | User story (stručně) | Stav |
|---|---|---|
| 001 | Kostra aplikace a nasazení lokálně: prázdná stránka s CSP, běží `npm run dev`, build prochází | hotovo |
| 002 | Zobrazit ukázkový strom (~100 smyšlených osob) s posunem a přiblížením – ověření knihovny | hotovo |
| 003 | Kliknutím na osobu se otevře detail s údaji a odkazy na příbuzné | hotovo |
| 004 | Otevřít a uložit rodokmen jako (zatím nešifrovaný) JSON soubor, kontrola platnosti | hotovo |
| 005 | Založit nový rodokmen a přidat osobu | hotovo |
| 006 | Upravit a smazat osobu; přidat rodiče / partnera / dítě přímo ve stromu; úpravy nedovolí vytvořit nepodporovaný vztah (viz omezení MVP) | hotovo |
| 014 | Zrušit jednotlivou vazbu, upravit datum sňatku a typ dítěte; platí všechna omezení MVP | hotovo |
| 015 | Propojit už existující osoby (rodič, partner, dítě); platí všechna omezení MVP. Následuje po 014 | hotovo |
| 007 | Zašifrovat soubor heslem při uložení a rozšifrovat při otevření | hotovo |
| 008 | Vyhledávání osoby a vycentrování stromu | hotovo |
| 016 | Redesign aplikace: modernější, čistý vzhled s dobrým UX, inspirovaný designovým jazykem produktů Claude (moderní barvy, místy „papírový“ dojem). Jen vzhled a ovládání, data a formát souboru se nemění; písma a ostatní prostředky jen místní nebo systémové (bez CDN). Před vývojem předložit uživateli návrh vzhledu; při velkém rozsahu rozdělit na víc stories. Hotová první část (vzhled, ikonky, strom „Listy papíru“, vlastní dialogy) v `main` | hotovo |
| 017 | Rodné příjmení: nepovinná kolonka u všech osob (u žen i mužů), v přidání i úpravě, v detailu a v uloženém souboru; dříve uložené soubory se dál otevřou. Následuje po 016 | hotovo |
| 018 | Redesign, další část: přeskupení ovládání (jedna horní lišta, nabídka „Soubor“, přiblížení v rohu plochy). Jedna lišta, „Uložit soubor“ v liště i v nabídce | hotovo |
| 011 | Rozvržení zvládne tři a více partnerů jedné osoby. Kruh partnerů, opakovaná dvojice a vztah s rodičem i jeho dítětem se neřeší (rozhodnutí uživatele, 2026-12-28). Následuje po 017. Analýza přepracována a body rozhodnuty 2026-12-30 | čeká na uživatele |
| 009 | Nasazení na GitHub Pages přes GitHub Actions | plánováno |
| 010 | Tisk / export do PDF, mobilní zobrazení | plánováno |
| 012 | Zrychlit rozvržení velkých stromů (200 osob trvá asi 7 s a stránka nereaguje); uživatel ji 2026-12-28 zařadil až za 007 | plánováno |

Poznámka: skutečná rodinná data se začnou zadávat až po story 007 (šifrování).

Omezení MVP (rozhodnutí uživatele, 2026-12-25; tři a více partnerů jedné osoby řeší story 011): aplikace neumí zobrazit kruh partnerů, stejnou dvojici dvakrát ani řetěz partnerů, v němž je jeden potomkem druhého (viz `architecture.md`). Takový strom se nezobrazí. Aplikace takový strom nesmí dovolit ani vytvořit: story 006 a 014 (a každá další, která mění vztahy) takovou úpravu zakáže se srozumitelným vysvětlením; story 004 takový soubor srozumitelně odmítne.
