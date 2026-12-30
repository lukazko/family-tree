# Rozhodnutí

Nejnovější nahoře. Formát: datum – téma – kontext – rozhodnutí – důsledky.

## 2026-12-30 – Tři a více partnerů (story 011)
- **Kontext:** dřívější rozhodnutí „složité partnerské vztahy jsou mimo MVP“ (níže) tím končí pro počet partnerů; kruh partnerů, zdvojená dvojice a partner potomkem druhého zůstávají zakázané.
- **Rozhodnutí (uživatel):** každá osoba je ve stromu jen jednou, ke vzdálenějším partnerům vede čára pod řadou; v místě křížení nesouvisejících čar je oblouček; partneři se střídají po obou stranách podle data sňatku; vestavěná ukázka se nemění.
- **Rozhodnutí (implementace):** skupina partnerů zůstává pro ELK jedním uzlem, pořadí v řadě a čáry pod kartami počítá aplikace (bez nové závislosti). Obloučky dostává vodorovná čára a počítají se až při kreslení z hotových bodů. Kruh se pozná sjednocováním množin, takže hláška jmenuje osobu, která v kruhu opravdu je. Rodina, kde má každý nejvýše dva partnery, se rozvrhne přesně jako dřív (hlídá referenční test).
- **Důsledky:** u mnoha partnerů je blok široký a řady vyšší; datum sňatku u takové rodiny mění rozvržení. U dvou osob se třemi a více partnery nemusí pořadí podle data platit u obou. Starší sestavení soubor se třemi partnery odmítne.

## 2026-12-28 – Šifrování souboru heslem
- **Kontext:** story 007.
- **Rozhodnutí (uživatel):** 007 má přednost před 012; vedle zašifrovaného uložení zůstává zvláštní tlačítko „Uložit bez šifrování“ s varováním; heslo nemá pravidla ani varování o síle; aplikace si ho pamatuje, dokud je stránka otevřená, a nikdy ho neposílá po síti; zapomenuté heslo nejde obnovit; heslo lze změnit.
- **Rozhodnutí (implementace):** AES-256-GCM a PBKDF2-SHA256 (600 000 iterací) z Web Crypto; Argon2id by vyžadoval závislost a uvolnění CSP. Binární hlavička souboru celá jako AAD s vlastním číslem verze. V paměti se drží neexportovatelný `CryptoKey`, ne text hesla.
- **Důsledky:** bezpečnost zašifrovaného souboru závisí jen na délce hesla, kterou si uživatel zvolí.

## 2026-12-28 – Propojení existujících osob
- **Kontext:** story 015.
- **Rozhodnutí (uživatel):** druhého rodiče dostane jen vybrané dítě; vazby se přidávají a odebírají přímo v sekcích detailu („×“ u osoby).
- **Rozhodnutí (implementace):** jedna funkce `linkRelative` pro zobrazení důvodu i provedení; seznam osob je běžný `<select>` (hledání až ve story 008). Nová osoba dostává dál druhého rodiče pro všechny děti partnerství (story 006), existující jen pro vybrané dítě.
- **Důsledky:** omezení „vazbu nelze znovu vytvořit“ ze story 014 končí. U velkého stromu je seznam dlouhý.

## 2026-12-26 – Rušení a úprava existujících vazeb
- **Kontext:** story 014.
- **Rozhodnutí (uživatel):** nejdřív opravy existujících vazeb, propojení existujících osob až ve story 015; po odebrání jednoho rodiče druhý zůstává; partnerství se společným dítětem zrušit nejde.
- **Rozhodnutí (implementace):** viditelný popisek tlačítka je krátký („Odebrat vazbu“), jméno nese `aria-label`. Rámec formuláře osoby se vyčlenil do `FormDialog`, aby ho sdílel formulář sňatku.
- **Důsledky:** do story 015 nejde odebranou vazbu mezi stávajícími osobami obnovit.

## 2026-12-25 – Úprava, smazání a přidání příbuzných
- **Kontext:** story 006.
- **Rozhodnutí (uživatel):** smazat lze kohokoli kromě poslední osoby i s vazbami; pojmenovaná osoba musí mít jméno nebo příjmení i po úpravě; data se ve formuláři ukazují česky; typ „nevlastní“ se nenabízí; druhý rodič patří všem dětem partnerství; nový partner se rodičem dosavadních dětí nestane; po přidání příbuzného zůstane otevřený detail původní osoby; úpravy a příbuzní jsou jedna story (spojeno s 013).
- **Rozhodnutí (implementace):** dvakrát zapsanou položku hledá vlastní krátký průchod textem (bez závislosti). Úprava porovnává hodnoty formuláře s předvyplněnými, ne s uloženou osobou. Jedinou osobu a neúspěšné rozvržení po smazání hlásí `window.alert`, protože žádný formulář otevřený není.
- **Důsledky:** do story 014 se chybná vazba opravuje smazáním a novým přidáním osoby.

## 2026-12-25 – Nový rodokmen, přidání osoby a neuložené změny
- **Kontext:** story 005.
- **Rozhodnutí (uživatel):** formulář má všechna zobrazovaná pole; povinné je jméno nebo příjmení; česká data se převádějí, jiný text zůstává; před zahozením se ptá standardní okno prohlížeče; oprava a mazání až ve story 006.
- **Rozhodnutí (implementace):** id osoby z `crypto.randomUUID()` (bez závislosti; vyžaduje HTTPS nebo `localhost`). Formulář je nativní modální `<dialog>`. Zámek „jedna příprava stromu najednou“ nahradil pravidlo „platí poslední otevření“ ze story 004. Neuložené změny jsou jediný příznak, bez porovnávání dat.
- **Důsledky:** uložení se považuje za provedené, i když uživatel stažení v prohlížeči zruší; úpravy (006) musí nastavovat tentýž příznak.

## 2026-12-25 – Otevření a uložení souboru
- **Kontext:** story 004.
- **Rozhodnutí (uživatel):** soubor s neznámou položkou se odmítne, aby se při uložení nic potichu neztratilo.
- **Rozhodnutí (implementace):** kontrola dat je ručně psaná místo dříve plánovaného Zodu (žádná nová závislost, formát je malý a hlášení mají být česká a jmenovat osobu). Prázdná pole se při čtení vypouštějí. Jiné kódování i binární soubor hlásí totéž („není v kódování UTF-8, nebo to není textový soubor“), protože je nejde spolehlivě rozlišit. Uložení je stažení přes odkaz s `download`, původní soubor se nepřepisuje.
- **Důsledky:** nová položka formátu se doplňuje do `types.ts`, `fields.ts` a `parse.ts`; uložený soubor je nešifrovaný až do story 007.

## 2026-12-25 – Složité partnerské vztahy jsou mimo MVP
- **Kontext:** story 011 (rozepsaná, nezačatá) měla doplnit zobrazení složitých partnerských vztahů.
- **Rozhodnutí (uživatel):** pro MVP nejsou důležité a aplikace je nebude umět. Story 011 je odložena.
- **Důsledky:** omezení v `architecture.md` trvají; rodinu s takovým vztahem (i jen s třemi partnery jedné osoby) nelze zobrazit. Aplikace ji nedovolí vytvořit: úpravy (story 006 a další) nepodporovaný vztah zakážou se srozumitelným vysvětlením a story 004 takový soubor odmítne.

## 2026-12-25 – Detail osoby: panel nad plochou stromu a „celý strom“
- **Kontext:** story 003. Panel nesmí při otevření a zavření pohnout stromem, ale „celý strom“ se má vejít vedle něj.
- **Rozhodnutí (implementace):** panel leží nad plochou (plocha nemění velikost). `TreeView` si pamatuje, kolik šířky panel zakrýval při posledním „Zobrazit celý strom“, a tuto hodnotu obnoví jen nové vyžádání nebo změna velikosti okna. Panel se před posunem na kartu vykreslí přes `flushSync`, aby šla změřit jeho šířka.
- **Důsledky:** po zavření panelu zůstane strom zmenšený vlevo, dokud uživatel nezmění velikost okna nebo nezvolí „Zobrazit celý strom“.

## 2026-12-25 – Oddalování: návrat k původnímu chování
- **Kontext:** story 002. Uživatel porovnal kompromis (záznam níže) s původním oddalováním.
- **Rozhodnutí (uživatel):** vrací se původní oddalování: místo pod ukazatelem drží vždy, poloha se neomezuje. AC14 upraveno.
- **Důsledky:** na nejmenším měřítku může být část stromu mimo plochu; vrátí ho „Zobrazit celý strom“ nebo `0`. Záznam níže je tím nahrazen.

## 2026-12-25 – Oddalování: kompromis mezi ukotvením a celým stromem (nahrazeno)
- **Kontext:** story 002. Držet místo pod ukazatelem (AC11) a mít na nejmenším měřítku vždy celý strom (AC14) nejde u okrajů zároveň.
- **Rozhodnutí (uživatel):** při oddalování místo pod ukazatelem drží; poloha se upraví jen tehdy, když by strom vyjížděl z plochy. Volný posun se neomezuje.
- **Důsledky:** u okrajů stromu místo pod ukazatelem ujede; na nejmenším měřítku nemusí být strom svisle uprostřed (vycentruje ho „Zobrazit celý strom“ nebo změna velikosti okna).

## 2026-12-25 – Způsob rozvržení a ovládání stromu
- **Kontext:** story 002. ELK neumí sám držet partnery vedle sebe.
- **Rozhodnutí:** partneři se slučují do jednoho uzlu s pevnými porty; generace se předávají jako ELK partitioning; posun a zoom jsou vlastní (bez `d3-zoom`); čáry mají `non-scaling-stroke`, aby byly vidět i na zmenšeném stromu.
- **Důsledky:** tři a více partnerů (a další výjimky v `architecture.md`) zatím zobrazit nelze; vyřešit před zadáváním vlastních dat.

## 2026-12-25 – Knihovna pro rozvržení stromu: elkjs
- **Kontext:** story 002. Zvažovány `family-chart` + D3 (karty skládá jako HTML řetězce, zobrazuje okolí jedné osoby), `elkjs` + vlastní vykreslení a vlastní rozvržení.
- **Rozhodnutí (schválil uživatel):** `elkjs` 0.12.2 (přesná verze), import `elkjs/lib/elk.bundled.js` bez web workeru. Knihovna dostane jen pořadová id a rozměry, texty vykresluje React. Posun a přiblížení jsou vlastní.
- **Ověření balíku před instalací:** licence `EPL-2.0 OR GPL-3.0-or-later`, žádné závislosti ani `engines`, poslední vydání 2026-11-25. V `elk.bundled.js` není `eval(`, `new Function`, `innerHTML`, `.html(`, `insertAdjacentHTML`, `setAttribute('style'`, `fetch(`, `XMLHttpRequest`, `importScripts` ani práce s `document`. Nálezy: `new Worker(url)` se spustí jen při zadané `workerUrl` (nezadáváme, použije se náhradní „worker“ v hlavním vlákně); `setTimeout` dostává jen funkce; adresy `http://` jsou jmenné prostory a odkazy na licence, nic se nestahuje.
- **Důsledky:** bundle větší o cca 1,5 MB (Vite to při buildu hlásí jako varování). Distribuovaná aplikace má uvést licenci knihovny (dořešit nejpozději ve story 009).

## 2026-12-25 – Nástroje a konfigurace kostry aplikace
- **Kontext:** story 001, implementace.
- **Rozhodnutí:**
  - TypeScript 6.0 místo 7, protože `typescript-eslint` podporuje jen `<6.1.0`.
  - `engines`: `^22.18.0 || ^24.0.0 || >=26.0.0` (průnik požadavků všech balíčků v `package-lock.json` včetně tranzitivních; dolní mez 22.18 určují `hashery` a `hookified`, které přináší ESLint). Po změně závislostí je potřeba rozsah znovu ověřit; `@types/node` ve verzi 22 odpovídá minimu a potřebují ho typy Vite a testy.
  - Vlastní kontrola obsazeného portu (`config/portGuard.ts`), protože `strictPort` nepozná obsazení druhé adresy `localhost`.
  - Vypnutý `modulePreload.polyfill` (používá `fetch()`), `assetsInlineLimit: 0` (`data:` URL by CSP zablokovala).
  - Vitest běží v `vmThreads`; výchozí nastavení selhává, je-li ve cestě terminálu malé písmeno disku.
- **Důsledky:** přechod na TypeScript 7 až po podpoře v `typescript-eslint`.

## 2026-12-25 – CSP a závislosti kostry aplikace
- **Kontext:** story 001. Přísná CSP se nesnese s vývojovým serverem (Fast Refresh, vkládané styly, WebSocket).
- **Rozhodnutí:** přísná CSP (nově i `form-action 'none'`) platí v buildu, vývojový server má uvolněnou bez cizích původů. Uživatel schválil vývojové závislosti `@vitejs/plugin-react`, `@types/react`, `@types/react-dom`, `@types/node` (jen bude-li potřeba), `eslint`, `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`.
- **Zdůvodnění závislostí:** `react`, `react-dom` (rozhraní), `typescript` (jazyk a typecheck), `vite` s `@vitejs/plugin-react` (vývojový server a build), `vitest` (testy), `@types/*` (typy), `eslint`, `@eslint/js`, `typescript-eslint` (lint a zákaz `any`), `eslint-plugin-react-hooks` (pravidla hooků).
- **Proč se CSP liší:** vývojový server potřebuje inline skript (Fast Refresh), inline styly a WebSocket na vlastní adresu; build nic z toho nepotřebuje.
- **Důsledky:** bezpečnost se ověřuje vždy na buildu (`npm run build` + `npm run preview`).

## 2026-12-25 – Projektový manažer jako hlavní agent
- **Kontext:** uživatel chce komunikovat primárně s jedním agentem, který orchestruje ostatní. Podagent nemůže spouštět další podagenty.
- **Rozhodnutí:** `project-manager` běží jako hlavní agent session (`.claude/settings.json` → `"agent"`), smí spouštět jen `analyst`, `developer-a`, `developer-b`, `tester`.
- **Důsledky:** uživatel mluví vždy s projektákem; ten nepíše produkční kód. Funguje od nové session v tomto repozitáři.

## 2026-12-25 – Způsob práce
- **Kontext:** vývoj má být po malých přískocích, s nezávislou kontrolou a s testem uživatelem před zařazením do `main`.
- **Rozhodnutí:** multiagentní postup analytik → vývojář A/B (vzájemná recenze) → tester, zastavení po každé story, merge do `main` jen po výslovném souhlasu. Podrobnosti v `workflow.md`.
- **Důsledky:** pomalejší, ale kontrolované; `main` je vždy uživatelem ověřený stav.

## 2026-12-28 – Vyhledávání osoby
- **Kontext:** story 008; najít osobu ve velkém stromu. Body o měřítku a prohledávaných údajích rozhodl uživatel.
- **Rozhodnutí:** hledá se jen ve jméně a příjmení; po výběru se karta vycentruje a měřítko se zvětší na 1 : 1, je-li menší (větší zůstane). Seznam je vlastní (combobox/listbox), bez knihovny; `<datalist>` neumí hledat bez diakritiky ani rozlišit shodná jména.
- **Důsledky:** chování seznamu (fokus, klávesy, rolování) udržuje aplikace a ověřuje se v prohlížeči.

## 2026-12-25 – Čistě klientská aplikace
- **Kontext:** hosting na GitHub Pages, požadavek na zabezpečení dat při přenosu.
- **Rozhodnutí:** žádný backend, data jen v lokálním souboru, šifrovaném heslem; CSP blokuje síťová spojení.
- **Důsledky:** žádný přenos dat po síti; žádná společná úprava více lidmi; zapomenuté heslo = ztráta dat.

## 2026-12-30 – Rodné příjmení (story 017)
- **Kontext:** nová nepovinná položka osoby `birthSurname`; datový model dosud říkal zvýšit `version` při každé změně.
- **Rozhodnutí (uživatel):** ukazuje se v detailu a v seznamech osob („roz. …“) a hledá se podle něj (doplňuje rozhodnutí ze story 008); na kartě ve stromu není. K pojmenování osoby nestačí. `version` zůstává `1`, verze se zvyšuje jen při změně, kterou nelze poznat z položek nebo která mění význam.
- **Důsledky:** starší sestavení odmítne soubor s rodným příjmením hlášením o neznámé položce; soubory bez něj otevře.

## 2026-12-29 – Redesign (story 016)
- **Kontext:** nový vzhled; první verzi uživatel při testu vrátil (barva, strom, ovládání).
- **Rozhodnutí:** zelená hlavní barva, jen světlý vzhled; strom ve stylu „Listy papíru“ se značkou pohlaví v rohu a kroužky jen u dvojic s datem sňatku; vlastní dialogy místo `confirm`/`alert`; ikonky jako vlastní inline SVG bez závislosti. Šířku textu na kartě odhaduje aplikace z tabulek změřených šířek znaků.
- **Důsledky:** dvojice bez data sňatku vypadá jako nesezdaná (stav vztahu se neukládá); na neověřených záložních písmech může velmi široký text přesáhnout a karta ho ořízne.

## 2026-12-30 – Přeskupení ovládání (story 018)
- **Kontext:** tři řádky ovládání nad stromem ubíraly místo.
- **Rozhodnutí (uživatel):** hlavička s legendou a pod ní jedna lišta; nabídka „Soubor“; tlačítka přiblížení vlevo dole. „Uložit soubor“ je v liště i v nabídce (po uživatelském testu).
- **Důsledky:** uložení má dvě místa; tlačítka v rohu mohou při zobrazení celého stromu překrýt kartu.
