# Architektura a bezpečnost

> Stav: aplikace zobrazuje zabudovaný ukázkový strom s posunem a přiblížením (story 002) a detail osoby ke čtení (story 003). Práce se soubory, úpravy a šifrování jsou zatím jen plán. Aktualizuj po každém přískoku.

## Cíl
Jeden uživatel upravuje rodokmen (do cca 100 osob, bez fotek). Data jsou v souboru; aplikace ho otevře, zobrazí strom, umožní detail osoby a úpravy a uloží zpět.

## Zásadní rozhodnutí
- **Čistě klientská aplikace** na GitHub Pages. Žádný backend, databáze ani přihlašování. Data se po síti nepřenáší: „nahrání“ = čtení lokálního souboru přes File API, „stažení“ = uložení Blob na disk.
- **Technologie:** TypeScript, React, Vite, testy Vitest, lint ESLint.
- **Strom:** `elkjs` počítá jen souřadnice; vykreslení (SVG v JSX), posun a přiblížení jsou vlastní.
- **Technologie (plán):** validace dat Zod; nasazení GitHub Actions → Pages.
- **Datový formát:** vlastní JSON (osoby + partnerství), viz `data-model.md`. Verzovaný (`version`).

## Bezpečnostní zásady
1. Soubor na disku je **šifrovaný**: AES-256-GCM, klíč z hesla přes PBKDF2-SHA256 (≥ 600 000 iterací), náhodná sůl, nový IV při každém uložení, hlavička souboru jako AAD. Web Crypto API, žádná vlastní kryptografie.
2. Zapomenuté heslo nejde obnovit (zdokumentovat uživateli v aplikaci).
3. CSP (meta tag, GitHub Pages neumí hlavičky): `default-src 'self'; connect-src 'none'; script-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'`. Žádné cizí zdroje (CDN, fonty, analytika). Vkládá ji `config/csp.ts`; vývojový server má uvolněnou variantu (viz `decisions.md`), proto se bezpečnost ověřuje na buildu. Styly patří do CSS souborů, inline `style` v HTML politika zablokuje.
4. Obsah souboru se vykresluje jen jako text (žádné `innerHTML`, `dangerouslySetInnerHTML`). Vstup se validuje schématem; neplatný soubor se odmítne srozumitelnou chybou.
5. Heslo ani rozšifrovaná data se nelogují, neukládají do `localStorage`/URL.
6. V repozitáři jsou jen smyšlená ukázková data.
7. Závislosti držet minimální a pevně zamčené (lockfile); každou novou závislost zdůvodnit v `decisions.md`.

## Struktura
```
index.html       vstupní stránka (bez CSP, tu doplňuje Vite plugin)
public/          statické soubory (ikona)
config/          Vite pluginy: CSP, kontrola obsazeného portu (+ testy)
src/
  main.tsx       připojení Reactu do stránky
  ui/            React komponenty, vyhodnocení kláves, kolečka a ukazatele (input.ts), texty (strings.ts), styly
  model/         typy, ukázková data, formát textů, příbuzní, rozvržení, výpočet pohledu (bez UI); (plán) schéma a operace
  io/            (plán) čtení a zápis souboru, šifrování
docs/ai/         dokumentace pro AI
docs/stories/    user stories s AC a výsledky testů
```
Zásada: logika (model, io) je nezávislá na UI a pokrytá unit testy.

## Tok dat při zobrazení
`sampleFamily` → `loadTree` → `layoutTree` (bloky partnerů, generace, graf pro ELK) → `TreeLayout` (polohy karet a lomené čáry) → `TreeDrawing`. Pohled (`View`: posun a měřítko) drží `TreeView` a mění ho čisté funkce z `viewport.ts`; `null` znamená „celý strom“. Přibližování i oddalování drží bod pod ukazatelem. Omezuje se jen měřítko (od „celý strom“ po 2×), poloha ne.

- ELK dostává jen pořadová id a rozměry, žádná data ze souboru.
- Partneři (řetěz) jsou pro ELK jeden uzel s pevnými porty: nahoře pro rodiče každé osoby, dole pro děti každého partnerství.
- Partnerství s biologickými i adoptovanými dětmi má dva začátky čar, aby plný kmen nepřekryl přerušovanou čáru.
- Rozvržení odmítne (chyba) tři a více partnerů, kruh partnerů, zdvojenou dvojici, cyklus předků a řetěz partnerů, v němž je jeden potomkem druhého (např. vztah s matkou i s její dcerou). Chyba se neloguje, mohla by obsahovat data.
- Rozvržení se počítá jen při načtení; posun a zoom mění jen `transform` (kresba je `memo`).

## Detail osoby
`TreeView` drží vybranou osobu jen v paměti a vykresluje `PersonPanel`; příbuzné mu skládá čistá funkce `relativesOf` (`model/relatives.ts`).

- **Klik a tažení:** plocha zachytává ukazatel, proto se karta (`data-person`) určí už při stisku a o kliku se rozhodne při puštění (`input.ts`). Do 5 px se strom nehýbe.
- Panel je **sourozenec** plochy stromu, ne potomek, takže kolečko, tažení a klávesy v něm strom neovládají. Překrývá jeho pravou část; „nezakrytá část“ = šířka plochy minus šířka panelu.
- Otevření a zavření panelu strom nepřepočítá. Šířka panelu se pro „celý strom“ zapamatuje ve chvíli, kdy o něj uživatel požádá, a přepočítá se až při změně velikosti okna. Nejmenší měřítko je „celý strom“ v právě nezakryté části.
- Rámeček vybrané karty je samostatný `rect` nad kresbou, kresba stromu se kvůli němu nepřekresluje.

Servery `dev` (port 5173) a `preview` (4173) poslouchají jen na `localhost` a při obsazeném portu skončí chybou.
