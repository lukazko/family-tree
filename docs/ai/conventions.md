# Konvence

> Doplňuj při zavedení nástrojů (lint, formátování, testy).

- Kontroly před předáním: `npm run lint` (bez varování), `npm run typecheck`, `npm test`, `npm run build`.
- Verze přímých závislostí jsou přesné (`npm install --save-exact`); nové závislosti jen po schválení.
- Testy leží vedle testovaného souboru (`*.test.ts(x)`), Vitest v prostředí Node; komponenty se testují přes `react-dom/server`.
- TypeScript má dvě konfigurace: `tsconfig.app.json` (`src`, DOM) a `tsconfig.node.json` (`config`, `vite.config.ts`).
- TypeScript ve striktním režimu, žádné `any` bez zdůvodnění v komentáři.
- Čisté funkce pro logiku modelu; vedlejší efekty (soubory, crypto) jen v `src/io`.
- Každá funkce s logikou má unit test; každé akceptační kritérium je pokryto testem nebo ručním scénářem ve story.
- UI texty v češtině, na jednom místě v `src/ui/strings.ts`. Výjimka: `<title>` v `index.html` (shodu hlídá test).
- Přístupnost: ovládání klávesnicí, popisky formulářových polí, dostatečný kontrast.
- Komentáře jen k „proč“, ne k „co“.
- Grafika stromu: poloha a tvar atributy SVG (`transform`, `x`, `y`), vzhled v `styles.css`; SVG v JSX bez `xmlns`.
- Formuláře jsou modální dialogy v rámci `ui/FormDialog.tsx`.
- Tlačítko, jehož popisek neříká, koho se týká, ho uvede v `aria-label`, který začíná viditelným popiskem.
- Tlačítko se symbolem místo popisku („×“) má `aria-label` i `title`, které říkají, co udělá a koho se týká.
- Logiku z komponent vytahuj do čistých funkcí, protože testy nemají DOM; chování v prohlížeči kryjí ruční scénáře.
- Co se ukazuje nad stromem (hlášení), leží mimo tok stránky, aby nezměnilo velikost plochy stromu.
- Barvy, písma, zaoblení a stín jsou proměnné v `:root` v `styles.css`; nové barvy se nepíšou přímo do pravidel. Jen světlý vzhled, jen systémová písma (patková `--serif` v nadpisech, jinak `--sans`).
- Paleta: papír `--paper` #f5f3ec, panel a dialog `--surface` #fcfbf7, plocha stromu `--canvas` #fdfcf6, text `--ink` #29261f, vedlejší text `--muted` #5f5a4e, dělicí linky `--rule` #ded9cb, obrys ovládacích prvků `--control` #8a8472, zvýraznění (zelená) `--accent` #2f5d3a (tmavší #23472c, podklad #e1ece2), fokus `--focus` #2563b0, chyba a mazání `--error` #9e1b32 (podklad #fbedee), čáry `--line` #6a6d5f, tečky podkladu `--dot` #dcdecb. Karty: `--card` #fffefb s okrajem `--card-edge` #cfd0bf; barva pohlaví (proužek a značka) `--male` #35597d, `--female` #8a5f12, `--unknown` #6b665a.
- Tlačítka mají čtyři druhy: běžné (`button` bez třídy), hlavní (`.primary`), mazací (`.danger`) a nenápadné (dnes jen „Uložit bez šifrování“). Nedostupné má `aria-disabled="true"` a je ztlumené. Hlavní a nenápadné určuje třída (`.primary`, `.quiet` v nabídce), ne pozice.
- Velikost písma 15px je na `body`, ne na `:root`: `rem` musí zůstat 16px, jsou v něm šířky panelu, dialogů a hledání.
- Tlačítka lišty, nabídky „Soubor“ a detailu osoby (kromě jmen příbuzných a jejich „×“) mají před popiskem ikonku `ui/Icon.tsx`: vlastní čárové SVG v barvě textu, skryté před čtečkou (popisek zůstává názvem tlačítka). Žádná knihovna ani obrázky. Tlačítka přiblížení v rohu plochy mají jen ikonku, název je v `aria-label` a `title`.
- Prvek se skrytím přes `hidden`, kterému CSS dává `display`, potřebuje i pravidlo `[hidden] { display: none }`.
- Strom (návrh A v `docs/design/016-tree-mockup.html`): karta je list papíru 150 × 72 se stínem ze dvou posunutých obdélníků (ne `filter`), proužkem vlevo a značkou pohlaví v pravém horním rohu; jméno bezpatkově nad patkovým příjmením, roky pod nimi. Dlouhé řádky zkracuje `ui/cardText.ts` (odhad z tabulek šířek znaků pro obě písma; po změně písma, velikosti nebo šířky karty je přeměřit v prohlížeči), celé jméno je v `<title>`. Text začíná pod značkou, aby ho nepřekryla.
- Jméno příbuzného a jeho „×“ jsou dvě tlačítka v jedné bublině (`.bubble`); důvod nedostupnosti i poznámka leží vedle bubliny.
- Dotazy a upozornění jdou jen přes dialog aplikace (`ui/useDialogs.ts`, texty v `ui/questions.ts`), ne přes `window.confirm`/`alert`.
- Commit zprávy: `feat|fix|test|docs|chore(NNN): stručný popis` anglicky.
