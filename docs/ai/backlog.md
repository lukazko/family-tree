# Backlog

Stavy: `plánováno` · `rozpracováno` · `čeká na uživatele` · `hotovo` (v `main`) · `odloženo` (mimo MVP).
Pořadí je orientační, analytik může navrhnout změnu. Každá položka se před vývojem rozepíše do `docs/stories/NNN-*.md`.

| # | User story (stručně) | Stav |
|---|---|---|
| 001 | Kostra aplikace a nasazení lokálně: prázdná stránka s CSP, běží `npm run dev`, build prochází | hotovo |
| 002 | Zobrazit ukázkový strom (~100 smyšlených osob) s posunem a přiblížením – ověření knihovny | hotovo |
| 003 | Kliknutím na osobu se otevře detail s údaji a odkazy na příbuzné | hotovo |
| 011 | Rozvržení zvládne i tři a více partnerů, kruh a řetěz partnerů a opakovanou dvojici (dluh ze 002); mimo MVP | odloženo |
| 004 | Otevřít a uložit rodokmen jako (zatím nešifrovaný) JSON soubor, kontrola platnosti | hotovo |
| 005 | Založit nový rodokmen a přidat osobu | hotovo |
| 006 | Upravit a smazat osobu; přidat rodiče / partnera / dítě přímo ve stromu; úpravy nedovolí vytvořit nepodporovaný vztah (viz omezení MVP) | rozpracováno |
| 014 | Propojit už existující osoby, zrušit jednotlivou vazbu, upravit datum sňatku a typ dítěte; platí všechna omezení MVP. Následuje po 006 | plánováno |
| 007 | Zašifrovat soubor heslem při uložení a rozšifrovat při otevření | plánováno |
| 008 | Vyhledávání osoby a vycentrování stromu | plánováno |
| 009 | Nasazení na GitHub Pages přes GitHub Actions | plánováno |
| 010 | Tisk / export do PDF, mobilní zobrazení | plánováno |
| 012 | Zrychlit rozvržení velkých stromů (200 osob trvá asi 7 s a stránka nereaguje); pořadí čeká na rozhodnutí uživatele, nejpozději před 007 | plánováno |

Poznámka: skutečná rodinná data se začnou zadávat až po story 007 (šifrování).

Omezení MVP (rozhodnutí uživatele, 2026-12-25): aplikace neumí zobrazit tři a více partnerů jedné osoby, kruh partnerů, stejnou dvojici dvakrát ani řetěz partnerů, v němž je jeden potomkem druhého (viz `architecture.md`). Takový strom se nezobrazí. Aplikace takový strom nesmí dovolit ani vytvořit: story 006 a 014 (a každá další, která mění vztahy) takovou úpravu zakáže se srozumitelným vysvětlením; story 004 takový soubor srozumitelně odmítne.

Drobnosti ze story 004 (řešit nejpozději ve story 006): uložený soubor může být kvůli odsazení větší než 5 MB a nepůjde otevřít; u dvakrát zapsané položky v jednom objektu se potichu použije poslední hodnota.

Drobnost ze story 005 (řešit ve story 006): pole formuláře osoby nemají `id` ani `name`, Edge na to upozorňuje v panelu „Problémy“.
