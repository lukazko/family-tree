# Konvence

> Doplňuj při zavedení nástrojů (lint, formátování, testy).

- TypeScript ve striktním režimu, žádné `any` bez zdůvodnění v komentáři.
- Čisté funkce pro logiku modelu; vedlejší efekty (soubory, crypto) jen v `src/io`.
- Každá funkce s logikou má unit test; každé akceptační kritérium je pokryto testem nebo ručním scénářem ve story.
- UI texty v češtině, připravené pro případnou lokalizaci (jedno místo s řetězci).
- Přístupnost: ovládání klávesnicí, popisky formulářových polí, dostatečný kontrast.
- Komentáře jen k „proč“, ne k „co“.
- Commit zprávy: `feat|fix|test|docs|chore(NNN): stručný popis` anglicky.
