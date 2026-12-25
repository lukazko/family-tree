# Architektura a bezpečnost

> Stav: plán, kód zatím neexistuje. Aktualizuj po každém přískoku.

## Cíl
Jeden uživatel upravuje rodokmen (do cca 100 osob, bez fotek). Data jsou v souboru; aplikace ho otevře, zobrazí strom, umožní detail osoby a úpravy a uloží zpět.

## Zásadní rozhodnutí
- **Čistě klientská aplikace** na GitHub Pages. Žádný backend, databáze ani přihlašování. Data se po síti nepřenáší: „nahrání“ = čtení lokálního souboru přes File API, „stažení“ = uložení Blob na disk.
- **Technologie (plán):** TypeScript, React, Vite; vykreslení stromu `family-chart` (D3), ověřit prototypem, případně vlastní rozvržení přes ELK.js; validace dat Zod; testy Vitest; nasazení GitHub Actions → Pages.
- **Datový formát:** vlastní JSON (osoby + partnerství), viz `data-model.md`. Verzovaný (`version`).

## Bezpečnostní zásady
1. Soubor na disku je **šifrovaný**: AES-256-GCM, klíč z hesla přes PBKDF2-SHA256 (≥ 600 000 iterací), náhodná sůl, nový IV při každém uložení, hlavička souboru jako AAD. Web Crypto API, žádná vlastní kryptografie.
2. Zapomenuté heslo nejde obnovit (zdokumentovat uživateli v aplikaci).
3. CSP (meta tag, GitHub Pages neumí hlavičky): `default-src 'self'; connect-src 'none'; script-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'`. Žádné cizí zdroje (CDN, fonty, analytika).
4. Obsah souboru se vykresluje jen jako text (žádné `innerHTML`, `dangerouslySetInnerHTML`). Vstup se validuje schématem; neplatný soubor se odmítne srozumitelnou chybou.
5. Heslo ani rozšifrovaná data se nelogují, neukládají do `localStorage`/URL.
6. V repozitáři jsou jen smyšlená ukázková data.
7. Závislosti držet minimální a pevně zamčené (lockfile); každou novou závislost zdůvodnit v `decisions.md`.

## Struktura (plán)
```
src/
  model/     typy, schéma, operace nad stromem (čisté funkce, bez UI)
  io/        čtení a zápis souboru, šifrování
  ui/        React komponenty (strom, detail, formuláře)
docs/ai/     dokumentace pro AI
docs/stories/ user stories s AC a výsledky testů
```
Zásada: logika (model, io) je nezávislá na UI a pokrytá unit testy.
