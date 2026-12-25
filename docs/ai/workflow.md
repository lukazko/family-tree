# Pracovní postup (závazný)

## Role
| Role | Agent | Dělá | Nedělá |
|---|---|---|---|
| Projektový manažer („orchestrátor“) | `project-manager` (hlavní agent session) | spouští agenty, předává si výstupy, hlídá pravidla, komunikuje s uživatelem, spravuje git | nepíše kód ani nehodnotí sám sebe |
| Analytik | `analyst` | vybere story, napíše akceptační kritéria a testovací scénáře | nepíše kód |
| Vývojář A / B | `developer-a`, `developer-b` | jeden implementuje, druhý dělá recenzi kvality; role se střídají každý přískok | neschvaluje vlastní kód |
| Tester | `tester` | nezávisle ověří každé AC, vrací závady | neopravuje produkční kód |
| Uživatel | člověk | akceptační test v lokálně nasazené aplikaci, rozhoduje o zařazení do `main` | |

## Cyklus přískoku
```
1. ANALÝZA     analyst → docs/stories/NNN-*.md (AC + scénáře + body k rozhodnutí)
               sporné body → orchestrátor je předloží uživateli; vývoj začne
               až po jeho rozhodnutí, to se zapíše do story a promítne do AC
2. VĚTEV       orchestrátor: git switch -c story/NNN-nazev (z aktuálního main)
3. VÝVOJ       implementátor (A nebo B) → commity na větvi
4. RECENZE     druhý vývojář → SCHVÁLENO / PŘEPRACOVAT   ┐ smyčka, dokud není SCHVÁLENO
               PŘEPRACOVAT → zpět implementátorovi        ┘ (max. 3 kola, pak eskalace uživateli)
5. TEST        tester → PROŠLO / VRÁTIT VÝVOJÁŘI          ┐ smyčka, dokud není PROŠLO
               VRÁTIT → implementátor → znovu recenze     ┘ (po opravě znovu krok 4 a 5)
6. NASAZENÍ    orchestrátor lokálně spustí aplikaci a dá uživateli
               odkaz/příkaz + stručný návod „co vyzkoušet“ (z testovacích scénářů)
7. STOP        práce se ZASTAVÍ. Čeká se na uživatele.
8. ROZHODNUTÍ  uživatel: a) vrací k přepracování → zpět na krok 3 s jeho připomínkami
                         b) výslovně schválí → merge do main (viz Git)
9. DOKUMENTACE orchestrátor zajistí aktualizaci docs/ai/ a backlogu, pak teprve další přískok
```
Rozdělení implementátor/recenzent se mezi přískoky střídá (A→B, pak B→A), aby oba znali celý kód.

## Přiměřený rozsah (rozhodnutí uživatele, 2026-12-25)
Platí od přískoku po story 006 a má přednost před obecnějšími formulacemi výše i v definicích agentů.
- **Stories** jsou malé, nejvýš asi 10–15 akceptačních kritérií.
- **Tester** dává verdikt ke každému AC, ale v prohlížeči ověřuje jen to, co nepokrývají automatické testy (fokus, měřítko, vzhled), a scénáře pro uživatele. U AC pokrytých automatickým testem stačí jako důkaz tento test.
- **Regrese** = automatické testy a jeden krátký průchod v prohlížeči. Velký strom se měří jen při změně rozvržení.
- **Recenze** se drží změn v diffu, bez vlastních zátěžových a náhodných testů.
- **Drobné úpravy** (texty, vzhled, bez změny dat a chování) jdou bez analytika a testera: jen vývoj a recenze. Test uživatele a souhlas se zařazením do `main` platí beze změny.

## Git
- `main` = jen to, co uživatel otestoval a výslovně schválil.
- Větve: `story/NNN-nazev` pro přískoky, `chore/…` pro nastavení a dokumentaci.
- Commity malé, zpráva v angličtině (`feat:`, `fix:`, `test:`, `docs:`, `chore:`), odkaz na číslo story.
- Merge do `main` až po výslovném „schvaluji / můžeš zařadit“ od uživatele. Doporučený způsob: `git merge --no-ff` (přískok zůstane vidět v historii). Push na GitHub se děje také až na výslovný pokyn.
- Před každým přískokem: `git status` musí být čistý a větev vychází z aktuálního `main`.

## Definice hotového (Definition of Done)
- Všechna AC mají v story verdikt `SPLNĚNO` od testera.
- Recenzent vydal `SCHVÁLENO`.
- Lint, typecheck, testy a build prochází.
- Aplikace běží lokálně a uživatel dostal návod k vyzkoušení.
- Dokumentace aktualizována.

## Údržba dokumentace pro AI
Dokumentace je součást přískoku, ne dodatek. Po každém přískoku (před stopem v kroku 7) zkontroluj a případně uprav:
- `docs/ai/architecture.md` – nové moduly, tok dat, rozhodnutí (zapiš i proč),
- `docs/ai/data-model.md` – změny struktury dat a verze formátu souboru,
- `docs/ai/conventions.md` – nově zavedené konvence,
- `docs/ai/backlog.md` – stav story (plánováno / rozpracováno / čeká na uživatele / hotovo),
- `docs/ai/decisions.md` – krátký záznam o netriviálním rozhodnutí (datum, kontext, rozhodnutí, důsledky).
Dokumentace popisuje **aktuální stav**, ne historii; historie je v gitu a ve `docs/stories/`.
