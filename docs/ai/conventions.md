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
- Commit zprávy: `feat|fix|test|docs|chore(NNN): stručný popis` anglicky.
