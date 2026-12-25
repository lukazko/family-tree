# Story 001 – Kostra aplikace a lokální spuštění

**Stav:** hotovo
**Větev:** `story/001-app-skeleton`
**Implementátor / recenzent:** developer-a / developer-b

## Příběh
Jako uživatel chci spustit na svém počítači prázdnou, zabezpečenou stránku aplikace Rodokmen, abych ověřil, že základ funguje a nikam nic neodesílá, než do něj začnou přibývat funkce.

## Rozsah
V přískoku:
- projekt Vite + React + TypeScript (strict) v kořeni repozitáře, lockfile,
- jedna stránka: nadpis „Rodokmen“ a věta „Aplikace je zatím prázdná. Funkce budou přibývat postupně.“, vlastní soubor se styly a vlastní ikona stránky,
- texty rozhraní na jednom místě,
- CSP v meta tagu (přísná v produkčním buildu, uvolněná jen pro vývojový server),
- příkazy `dev`, `build`, `preview`, `lint`, `typecheck`, `test`,
- alespoň jeden smysluplný automatický test.

**Není v přískoku:** strom, ukázková data, datový model a jeho validace, knihovna pro strom (002), detail osoby (003), otevírání a ukládání souborů (004), úpravy osob (005, 006), šifrování (007), vyhledávání (008), GitHub Actions, nasazení na Pages a nastavení `base` cesty (009), tisk a mobilní zobrazení (010). Také žádný router, UI knihovna, lokalizační knihovna, formátovač (Prettier) ani prázdné adresáře do zásoby (`src/model`, `src/io`).

## Akceptační kritéria

**Instalace a kontroly (příkazy v kořeni repozitáře)**
- AC1: Na čistém klonu větve (bez `node_modules`) skončí `npm ci` úspěšně. `package-lock.json` je commitnutý a verze přímých závislostí v `package.json` jsou přesné (bez `^` a `~`). `package.json` uvádí v `engines` minimální verzi Node.js.
- AC2: `npm run lint` skončí s kódem 0, bez chyb a varování.
- AC3: `npm run typecheck` skončí s kódem 0. Kontroluje aplikaci, testy i konfiguraci Vite a TypeScript má zapnutý `strict`.
- AC4: `npm test` proběhne jednorázově (nezůstane čekat na změny), spustí alespoň 1 test a všechny projdou.
- AC5: `npm run build` skončí s kódem 0 a vytvoří `dist/index.html`. Při typové chybě build selže.

**Spuštění a zobrazení**
- AC6: `npm run dev` vypíše adresu `http://localhost:5173/`. Na ní je nadpis „Rodokmen“ a věta ze sekce Rozsah, titulek karty je „Rodokmen“ a stránka má `lang="cs"`.
- AC7: Při běžícím `npm run dev` se uložená změna textu rozhraní projeví v otevřeném prohlížeči bez ručního obnovení.
- AC8: `npm run preview` po buildu vypíše adresu `http://localhost:4173/`. Na ní je stejný obsah jako v AC6 a vlastní styly jsou použité (text je vycentrovaný).
- AC9: V konzoli prohlížeče není po načtení žádná chyba ani porušení CSP, a to na adrese z `dev` i z `preview`.
- AC10: Je-li port obsazený, `dev` i `preview` skončí s chybovou hláškou a nepřejdou potichu na jiný port.
- AC11: `dev` i `preview` poslouchají jen na `localhost`, ne v místní síti (výpis neobsahuje žádnou síťovou IP adresu).

**Bezpečnost**
- AC12: `dist/index.html` obsahuje právě jeden CSP meta tag s touto politikou, umístěný v `<head>` před všemi skripty a styly:
  `default-src 'self'; connect-src 'none'; script-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'`
  Neobsahuje `unsafe-inline` ani `unsafe-eval` a nemá žádný inline skript ani inline styl.
- AC13: Na adrese z `preview` prohlížeč zablokuje pokus o `fetch` na cizí i vlastní adresu a pokus o načtení cizího skriptu; v konzoli je hlášení o porušení CSP.
- AC14: Při načtení stránky z `preview` míří všechny požadavky v záložce Síť jen na `localhost:4173`. Zdrojový `index.html`, `src/` a CSS neodkazují na CDN, cizí skripty, fonty, obrázky ani analytiku.
- AC15: Vývojový server má vlastní, uvolněnou CSP, která se do buildu nedostane a nepovoluje žádný cizí původ (viz Technický návrh).

**Dokumentace**
- AC16: `decisions.md` zdůvodňuje nové závislosti a rozdíl mezi CSP pro vývoj a pro build; `architecture.md`, `conventions.md` a `backlog.md` odpovídají skutečnému stavu.

## Testovací scénáře

Scénáře se spouštějí v PowerShellu ve složce `c:\Users\lukas\github-local\family-tree`, na větvi `story/001-app-skeleton`. Potřebujete Node.js (aktuální LTS); verzi ukáže `node --version`. Pokud PowerShell odmítne spustit `npm` kvůli zásadám spouštění skriptů, pište `npm.cmd` místo `npm`. V prohlížeči (Edge nebo Chrome) použijte anonymní okno, aby do konzole a sítě nezasahovala rozšíření.

1. **Instalace a kontroly** (AC1–AC5): postupně `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.
   → Každý příkaz doběhne bez chyby a vrátí příkazový řádek. `npm test` ukáže alespoň 1 úspěšný test. Vznikne složka `dist`.
2. **Vývojový server** (AC6, AC9, AC11): `npm run dev`, otevřít `http://localhost:5173/`, stisknout F12 (Konzole), obnovit stránku.
   → Vidíte nadpis „Rodokmen“ a větu o prázdné aplikaci, titulek karty „Rodokmen“, v konzoli žádné červené chyby. Terminál neukazuje žádnou síťovou IP adresu.
3. **Živá změna** (AC7): server nechat běžet, v `src/ui/strings.ts` upravit větu (např. přidat „test“) a uložit.
   → Stránka se sama změní. Potom změnu vraťte (Ctrl+Z) a uložte.
4. **Obsazený port** (AC10): server z kroku 2 nechat běžet, v druhém okně PowerShellu spustit `npm run dev`.
   → Druhé spuštění skončí hláškou, že port 5173 je obsazený. První server běží dál. Pak ho ukončete (Ctrl+C).
5. **Produkční podoba** (AC8, AC9, AC14): `npm run build`, `npm run preview`, otevřít `http://localhost:4173/`, F12 → záložka Síť, obnovit stránku.
   → Stejný obsah, text vycentrovaný, konzole bez chyb, všechny požadavky jen na `localhost:4173`.
6. **CSP v souboru** (AC12): `Select-String -Path dist\index.html -Pattern "Content-Security-Policy"`
   → Najde jeden řádek s politikou z AC12, bez `unsafe-inline` a `unsafe-eval`.
7. **Blokování odesílání** (AC13): na `http://localhost:4173/` do konzole zadat (Chrome/Edge může nejdřív chtít napsat `allow pasting`):
   - `fetch('https://example.com')`
   - `fetch('/')`
   - `const s = document.createElement('script'); s.src = 'https://example.com/x.js'; document.head.appendChild(s)`

   → U všech tří se objeví hlášení, že požadavek porušuje Content Security Policy. V záložce Síť není žádný úspěšný požadavek na `example.com`.
8. **Chybový případ, build s chybou** (AC5, ověřuje tester): dočasně přidat do zdrojového souboru řádek `const x: number = 'a';` a spustit `npm run build`.
   → Build skončí chybou. Změnu vrátit.

Ověřuje tester čtením souborů a výpisů: přesné verze a `engines` (AC1), `strict` a rozsah typecheck (AC3), obsah `dist/index.html` (AC12), zdrojové soubory (AC14), dev CSP (AC15), poslech `preview` jen na `localhost` (AC11), obsazený port 4173 (AC10), dokumentace (AC16).

## Technický návrh (stručně)

**Soubory:** `package.json`, `package-lock.json`, `tsconfig*.json`, `vite.config.ts`, konfigurace ESLint, `index.html`, `public/` (ikona), `src/main.tsx`, `src/ui/App.tsx`, `src/ui/strings.ts`, styly, test. Datový model se nemění.

**CSP a vývojový server.** Přísná politika se s `npm run dev` nesnese: React plugin vkládá inline skript (Fast Refresh), Vite vkládá styly jako `<style>` a živé obnovování používá WebSocket. Návrh:
- CSP vkládá do `index.html` malý vlastní plugin ve `vite.config.ts` podle režimu (bez další závislosti).
- Build (a tedy `preview`): přesně politika z AC12.
- Dev: `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'`.
- **Bezpečnostní zásady se ověřují vždy na buildu.** Uživatelský akceptační test v tomto i dalších přískocích má proběhnout přes `npm run build` a `npm run preview`.

**Testy:** stačí Vitest v prostředí Node, např. test, že politika pro build odpovídá AC12 a dev politika neobsahuje cizí původ, a test vykreslení `App` přes `react-dom/server`. Není potřeba jsdom ani Testing Library.

**Rizika:**
- Vite může malé soubory vkládat jako `data:` URL, které CSP zablokuje (nastavit `build.assetsInlineLimit: 0`).
- Bez vlastní ikony hlásí prohlížeč chybu 404 na `favicon.ico`.
- Inline atributy `style` v HTML CSP zablokuje; styly patří do CSS souborů. Týká se i výběru knihovny ve story 002.
- Porty: `strictPort` pro `dev` i `preview`.

### Závislosti

| Závislost | Typ | K čemu | Schválení |
|---|---|---|---|
| `react`, `react-dom` | běhová | rozhraní | schváleno (architecture.md, React) |
| `typescript` | vývojová | jazyk, typecheck | schváleno (architecture.md) |
| `vite` | vývojová | dev server, build, preview | schváleno (architecture.md) |
| `vitest` | vývojová | testy | schváleno (architecture.md) |
| `@vitejs/plugin-react` | vývojová | podpora Reactu ve Vite | schváleno uživatelem (nejmenovaná, plyne z React + Vite) |
| `@types/react`, `@types/react-dom` | vývojová | typy pro React | schváleno uživatelem (nejmenované) |
| `@types/node` | vývojová | typy pro konfiguraci a testy, jen bude-li potřeba | schváleno uživatelem |
| `eslint`, `@eslint/js` | vývojová | lint | schváleno uživatelem (lint vyžaduje Definice hotového, nástroj není určen) |
| `typescript-eslint` | vývojová | lint TypeScriptu, zákaz `any` | schváleno uživatelem |
| `eslint-plugin-react-hooks` | vývojová | kontrola pravidel hooků | schváleno uživatelem |

Jakákoli další závislost mimo tabulku vyžaduje nové potvrzení. Zod, `family-chart`, D3 a ELK.js se v tomto přískoku neinstalují.

## Bezpečnostní poznámky
- Story nepracuje s daty, soubory ani šifrováním. Zakládá ale CSP, o kterou se opírají další přískoky.
- Uvolněná dev politika platí jen na vývojovém serveru. Do vývojového serveru se nikdy nezadávají skutečná rodinná data.
- `connect-src 'none'` neblokuje navigaci ani odeslání formuláře; formuláře blokuje `form-action 'none'`.
- V repozitáři nesmí být `node_modules`, `dist` ani soubory `.env` (už je v `.gitignore`).

## Rozhodnutí k otevřeným otázkám (uživatel, 2026-12-25)
1. Závislosti označené „potvrdit“ jsou schváleny.
2. Vývojový server má uvolněnou CSP, přísná platí v buildu.
3. Do CSP se přidává `form-action 'none'` (promítnuto do AC12 a dev politiky).
4. Node.js je nainstalovaný (v26.15.1, npm 11.21.3).

## Implementační poznámky
**Co vzniklo**
- `index.html`, `src/main.tsx`, `src/ui/` (`App.tsx`, `strings.ts`, `styles.css`), `public/favicon.svg` – prázdná stránka.
- `config/csp.ts` – vkládá CSP jako první prvek `<head>`. Vkládá ji textově, protože značky generované Vite zapisují apostrofy jako `&#39;` a politika by v `dist/index.html` nebyla čitelná podle AC12.
- `config/portGuard.ts` – doplněk k `strictPort`. `localhost` jsou dvě adresy (`127.0.0.1` a `::1`); když port drží jiný program jen na `127.0.0.1`, Vite potichu naběhne na `::1` (ověřeno na tomto počítači). Po spuštění se proto zkontroluje druhá adresa, a je-li obsazená, server skončí s chybou. Řádek s adresou se může vypsat ještě před chybou.
- `vite.config.ts` – `assetsInlineLimit: 0`, vypnutý `modulePreload.polyfill` (obsahuje `fetch()`, který CSP zakazuje), testy běží v `vmThreads` (s výchozím nastavením selžou všechny sady, když má terminál ve cestě malé písmeno disku `c:\`).
- TypeScript je ve verzi 6.0, ne 7: `typescript-eslint` verzi 7 zatím nepodporuje.
- Nad rámec tabulky závislostí nebylo přidáno nic.

**Jak ručně vyzkoušet:** podle testovacích scénářů výše.

**Pozor na port 5173:** při implementaci ho na tomto počítači držel Vite server jiného projektu (`127.0.0.1:5173`). Dokud běží, `npm run dev` správně skončí chybou o obsazeném portu; pro scénáře 2–4 je potřeba ho nejdřív ukončit. `preview` (port 4173) tím dotčen není.

**Ověřeno vývojářem** (Windows 11, Node 26.15.1, npm 11.21.3)
- `npm ci` na čistém klonu, `lint`, `typecheck`, `test` (5 souborů, 19 testů), `build`: bez chyb. Build s úmyslnou typovou chybou skončil chybou.
- `preview` a `dev` (dev na portu 5174 přes `npm run dev -- --port 5174`, protože 5173 byl obsazený) v headless Edge: obsah, `lang`, titulek a vycentrování v pořádku, žádná chyba v konzoli, požadavky jen na `localhost`, živá změna textu bez obnovení.
- `preview` v headless Edge: `fetch` na cizí i vlastní adresu a cizí skript zablokovány kvůli CSP.
- Neověřeno: běžné (ne headless) okno prohlížeče, `dev` přímo na portu 5173, Node 22 a 24.

**Opravy po recenzi kola 1**
1. `engines` zvýšeno na `^22.18.0 || ^24.0.0 || >=26.0.0` v `package.json` i lockfile; ověřeno proti `engines` všech zamčených balíčků (porovnáním vzorku verzí 18.0–32.40).
2. Pojistka portu má testy pro `dev` i `preview`, oba směry obsazení i volnou adresu. `portGuardPlugin` kvůli tomu volitelně přijímá kontrolní funkci. `config/viteConfig.test.ts` hlídá, že jsou oba pluginy zapojené.
3. Volba politiky podle režimu má test.
4. Test nad skutečným `index.html` hlídá, že politika neskončí v komentáři.
5. Do `portGuard.ts` doplněn komentář, proč se kontroluje až po `listening`.
6. Kontrola cizích zdrojů nově prochází i `src/` včetně CSS, s oběma druhy uvozovek a `url()`.

U bodů 2–4 a 6 ověřeno, že po záměrném rozbití kódu testy selžou.

## Recenze
### Kolo 1 (developer-b, 2026-12-25): PŘEPRACOVAT

**Povinné**
1. `package.json:7` – `engines` neodpovídá zamčeným závislostem. `hashery@3.0.6` vyžaduje Node `>=22.18` a `hookified@3.3.1` `>=22.18.0` (obě přes `eslint` → `file-entry-cache` → `flat-cache`), deklarováno je `^22.13.0`. Na Node 22.13–22.17 `npm ci` hlásí `EBADENGINE` (s `engine-strict` selže). Návrh: `^22.18.0 || ^24.0.0 || >=26.0.0`, upravit `package-lock.json` a zdůvodnění v `decisions.md` („průnik požadavků Vite, Vitest a ESLint“ nezahrnuje tranzitivní závislosti).
2. `config/portGuard.ts:22-35` – vlastní logika pojistky (volba druhé adresy, ukončení procesu) nemá žádný test; `portGuard.test.ts` ověřuje jen `isPortTaken`. Nepokrývá ji ani ruční scénář 4: druhý `npm run dev` narazí na obsazené `::1`, takže ho zastaví už `strictPort`. Pojistku lze smazat a testy i scénáře dál projdou. Návrh: test, kde server naslouchá na `::1`, jiný drží stejný port na `127.0.0.1` a `process.exit` je nahrazen špionem, plus opačný případ (volná adresa, žádné ukončení).
3. `config/csp.ts:22-29` – volba politiky podle režimu (`context.server ? devCsp : buildCsp`) není testovaná. Prohozené větve by dostaly uvolněnou CSP do buildu a všechny testy by prošly (AC12, AC15; konvence „každá funkce s logikou má unit test“). Návrh: test `cspPlugin`, který zavolá handler s `context.server` i bez něj.

**Doporučené (neblokují)**
4. `config/csp.ts:18-23` – chybějící `<head>` správně shodí build. Kdyby se ale text `<head>` objevil dřív v komentáři, politika se potichu vloží do komentáře. V dnešním `index.html` to nehrozí; stálo by za to to zmínit v komentáři nebo hlídat testem nad skutečným `index.html`.
5. `config/portGuard.ts:22` – doplnit do komentáře, proč se kontroluje až po `listening`: kontrola v `configureServer` by při restartu serveru (změna `vite.config.ts`) narazila na vlastní starý server a nabízí se jako zdánlivé zjednodušení.
6. `config/indexHtml.test.ts:14` – kontrola cizích zdrojů hlídá jen `index.html` a dvojité uvozovky, ne `src/` a CSS (AC14 zatím ověří tester).

**Ověřeno recenzentem** (Windows 11, Node 26.15.1)
- `lint`, `typecheck`, `test` (8/8), `build` v pracovní kopii a `npm ci`, `build`, `test` na čistém klonu: bez chyb. `dist/index.html` odpovídá AC12, dev stránka má uvolněnou CSP jako první prvek `<head>`.
- AC10 pro `dev` (port 5199) i `preview` (4173) s cizím programem na `127.0.0.1`, `::1`, `0.0.0.0` a `::`: vždy kód 1. Restart dev serveru po změně konfigurace proběhl bez falešného poplachu.
- `portGuard.ts` je pro AC10 potřebný (Vite 8 u obsazené druhé adresy nanejvýš varuje) a funkčně správný. Výpis adresy před chybou je přijatelný.
- `pool: 'vmThreads'` je oprávněný: s cestou `c:\…` selžou `forks` i `threads` (4/4 sady), `vmThreads` projde.
- TypeScript 6 je správně: `typescript-eslint` vyžaduje `<6.1.0`.
- CSP a cizí zdroje: bez výhrad. Nic nad rámec story kromě zdůvodněné pojistky portu.
- Neověřováno: chování v prohlížeči (AC7, AC9, AC13), Node 22 a 24.

### Kolo 2 (developer-b, 2026-12-25): SCHVÁLENO
Posouzen `git diff 4ccf1db..85ef134`. Všech 6 výhrad z kola 1 je vyřešeno, bez regresí a zbytečné složitosti.

**Drobnost (neblokuje, k řešení až při potřebě)**
1. `config/indexHtml.test.ts:13` – vzor zakazuje v `src/` jakoukoli adresu `http(s)://`, tedy i jmenný prostor `http://www.w3.org/2000/svg`, který bude potřeba při ručním vytváření SVG (story 002). Pak do testu doplnit úzkou výjimku, ne ho oslabit plošně.

**Ověřeno recenzentem** (Windows 11, Node 26.15.1)
- `lint`, `typecheck`, `test` (5 souborů, 19 testů), `build`: bez chyb. `dist/index.html` odpovídá AC12.
- `engines` vyhovuje všem 144 balíčkům s `engines` v lockfile (vzorek verzí Node 18–30).
- V kopii mimo repozitář (po `npm ci`) testy selžou při prohozené politice, odstraněném ukončení procesu, chybějícím háčku pro `preview`, nezapojeném pluginu, `<head>` v komentáři i cizí adrese v CSS.
- Neověřováno: chování v prohlížeči (AC7, AC9, AC13), Node 22 a 24.

## Výsledek testování
**Verdikt: PROŠLO** (tester, 2026-12-25, commit `349db37` + testy testera). Závady k vrácení vývojáři nejsou; dvě poznámky jsou pod tabulkou.

Prostředí: Windows 11, Node 26.15.1, npm 11.21.3, headless Microsoft Edge (InPrivate, čistý profil) ovládaný přes DevTools Protocol. Port 5173 držel po celou dobu cizí Vite server jiného projektu (`127.0.0.1:5173`), ten zůstal běžet; vlastní vývojový server byl proto ověřen na portu 5174 (`npm run dev -- --port 5174`).

| AC | Verdikt | Důkaz |
|---|---|---|
| AC1 | SPLNĚNO | Čistý klon větve: `npm ci` kód 0 (175 balíčků, 0 zranitelností). `package-lock.json` je v gitu, všechny přímé závislosti mají přesné verze, `engines.node` = `^22.18.0 \|\| ^24.0.0 \|\| >=26.0.0`. Hlídá i `config/acceptance.test.ts`. |
| AC2 | SPLNĚNO | `npm run lint` (`--max-warnings 0`): kód 0, v klonu i v pracovní kopii. |
| AC3 | SPLNĚNO | `npm run typecheck`: kód 0. `strict: true` v `tsconfig.base.json`, obě konfigurace ho dědí. Úmyslná typová chyba v `src/ui/strings.ts`, `src/ui/App.test.tsx`, `config/csp.ts` i `vite.config.ts` byla pokaždé nahlášena. |
| AC4 | SPLNĚNO | `npm test` doběhl a skončil: 6 souborů, 25 testů, vše prošlo (před doplněním testů testera 5 a 19). Totéž z PowerShellu s cestou `c:\…`. |
| AC5 | SPLNĚNO | `npm run build`: kód 0, vznikl `dist/index.html`. S řádkem `const x: number = 'a';` (v klonu, 4 různé soubory) kód 2, `error TS2322`, `dist` nevznikl. |
| AC6 | SPLNĚNO (obsah ověřen na portu 5174) | `npm run dev` vypsal `Local: http://localhost:5173/` (a hned skončil, port byl obsazený cizím serverem). Na `http://localhost:5174/`: nadpis „Rodokmen“, věta ze sekce Rozsah, titulek „Rodokmen“, `lang="cs"`. Výchozí port 5173 potvrzuje i test konfigurace. Stránka přímo na 5173 zobrazena nebyla. |
| AC7 | SPLNĚNO (port 5174) | Úprava věty v `src/ui/strings.ts` se v otevřené stránce projevila do 2,5 s bez obnovení (značka `window.__marker` zůstala, v konzoli `[vite] hot updated`). Po vrácení souboru se vrátil i text. |
| AC8 | SPLNĚNO | `npm run preview` vypsal `http://localhost:4173/`; stejný obsah, titulek a `lang`, `main` má `text-align: center` (ověřeno i na snímku obrazovky). |
| AC9 | SPLNĚNO | Po obnovení stránky žádná chyba, výjimka ani porušení CSP. `preview`: konzole prázdná. `dev` (port 5174): jen ladicí a informační zprávy Vite a React DevTools. |
| AC10 | SPLNĚNO | `npm run dev` s cizím serverem na `127.0.0.1:5173`: `Error: Port 5173 is already in use`, kód 1. `preview` s cizím programem na portu 4173 na `127.0.0.1`, `::1`, `0.0.0.0` i `::`: pokaždé chyba a kód 1. Na jiný port nepřešel. Druhé spuštění vlastního serveru: kód 1, viz poznámka 1. |
| AC11 | SPLNĚNO | `netstat`: `dev` i `preview` naslouchají jen na `[::1]`. Výpis neobsahuje síťovou adresu, spojení na IP adresu v místní síti neprošlo (timeout). |
| AC12 | SPLNĚNO | `dist/index.html`: právě jeden CSP meta tag s přesnou politikou z AC12, první prvek `<head>`, žádné `unsafe-*`, inline skript ani styl (`Select-String`, výpis souboru, test nad výstupem buildu). |
| AC13 | SPLNĚNO | Na `localhost:4173`: `fetch` na `https://example.com` i `/` odmítnut, cizí skript zablokován; v konzoli hlášení o porušení `connect-src 'none'` a `script-src 'self'`. Navíc zablokovány inline skript, cizí obrázek, `sendBeacon`, WebSocket a odeslání formuláře. |
| AC14 | SPLNĚNO | Načtení stránky z `preview`: požadavky jen na `localhost:4173` (`/`, JS, CSS, `favicon.svg`). V `index.html` a `src/` žádná adresa `http(s)://`, `@import` ani `url()`. |
| AC15 | SPLNĚNO | Dev server (port 5174) posílá politiku z Technického návrhu, povoluje jen `'self'`, `'none'`, `'unsafe-inline'`. Build obsahuje jen přísnou politiku. |
| AC16 | SPLNĚNO | `decisions.md` zdůvodňuje závislosti a rozdíl CSP; `architecture.md`, `conventions.md` a `backlog.md` (001 rozpracováno) odpovídají stavu v době testu. |

**Testovací scénáře:** 1–3 a 5–8 prošly (2 a 3 na portu 5174, 1 a 8 na čistém klonu). Scénář 4 skončí chybou a první server běží dál, ale s jiným textem hlášky (poznámka 1).

**Doplněné testy:** `config/acceptance.test.ts` (přesné verze a `engines`, `strict`, nastavení serverů, skutečný výstup buildu). Ověřeno, že při vložení dev politiky do buildu test selže.

**Poznámky (neblokují, není potřeba měnit produkční kód)**
1. Scénář 4 očekává hlášku o obsazeném portu 5173. Vite 8.4 ale druhý server **stejného projektu** zastaví dřív vlastním zámkem: `Found another Vite dev process for this project at http://localhost:…/ (PID …). Pass --bypass-lock to bypass this check.` (ověřeno pro `dev` na 5174 a `preview` na 4173). Hláška `Port … is already in use` se objeví, když port drží jiný program; s `--bypass-lock` i u vlastního serveru. Tvrzení v recenzi (kolo 1, bod 2), že druhý `npm run dev` zastaví `strictPort`, tedy neplatí.
2. Neověřeno (mimo AC): běžné okno prohlížeče (ne headless), Chrome (není nainstalovaný), Node 22 a 24, ukončení přes Ctrl+C.

## Návod pro uživatelský test
V PowerShellu (pokud odmítne `npm`, pište `npm.cmd`):

```powershell
cd c:\Users\lukas\github-local\family-tree
npm ci
npm run build
npm run preview
```

V anonymním okně otevřete `http://localhost:4173/` a stiskněte F12.
1. Vidíte vycentrovaný nadpis „Rodokmen“ a větu o prázdné aplikaci, karta se jmenuje „Rodokmen“.
2. Po obnovení (F5) je konzole bez chyb a v záložce Síť jsou jen požadavky na `localhost:4173`.
3. Do konzole zadejte `fetch('https://example.com')` (případně nejdřív `allow pasting`). Objeví se hlášení o porušení Content Security Policy.
4. V druhém okně spusťte znovu `npm run preview`. Skončí chybou `Found another Vite preview process…`, první server běží dál. Ukončení: Ctrl+C.

Vývojový server (`npm run dev`, `http://localhost:5173/`): na portu 5173 teď běží Vite server jiného vašeho projektu, takže příkaz správně skončí chybou o obsazeném portu. Buď ten server nejdřív ukončete, nebo spusťte `npm run dev -- --port 5174`.

## Rozhodnutí uživatele
Schváleno uživatelem a zařazeno do `main`, 2026-12-25.
