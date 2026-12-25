# Architektura a bezpečnost

> Stav: aplikace zobrazuje ukázkový strom nebo otevřený soubor s posunem a přiblížením (002), detail osoby ke čtení (003), umí soubor otevřít a uložit jako nešifrovaný JSON (004), založit nový rodokmen a přidat osobu bez vztahů (005). Úpravy, mazání, vztahy a šifrování jsou zatím jen plán. Aktualizuj po každém přískoku.

## Cíl
Jeden uživatel upravuje rodokmen (do cca 100 osob, bez fotek). Data jsou v souboru; aplikace ho otevře, zobrazí strom, umožní detail osoby a úpravy a uloží zpět.

## Zásadní rozhodnutí
- **Čistě klientská aplikace** na GitHub Pages. Žádný backend, databáze ani přihlašování. Data se po síti nepřenáší: „nahrání“ = čtení lokálního souboru přes File API, „stažení“ = uložení Blob na disk.
- **Technologie:** TypeScript, React, Vite, testy Vitest, lint ESLint.
- **Strom:** `elkjs` počítá jen souřadnice; vykreslení (SVG v JSX), posun a přiblížení jsou vlastní.
- **Kontrola dat:** ručně psaná, bez knihovny (`model/parse.ts`, `model/rules.ts`).
- **Technologie (plán):** nasazení GitHub Actions → Pages.
- **Datový formát:** vlastní JSON (osoby + partnerství), viz `data-model.md`. Verzovaný (`version`).

## Bezpečnostní zásady
1. Soubor na disku má být **šifrovaný** (plán, story 007; do té doby se ukládá nešifrovaný a aplikace to říká): AES-256-GCM, klíč z hesla přes PBKDF2-SHA256 (≥ 600 000 iterací), náhodná sůl, nový IV při každém uložení, hlavička souboru jako AAD. Web Crypto API, žádná vlastní kryptografie.
2. Zapomenuté heslo nejde obnovit (zdokumentovat uživateli v aplikaci).
3. CSP (meta tag, GitHub Pages neumí hlavičky): `default-src 'self'; connect-src 'none'; script-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'`. Žádné cizí zdroje (CDN, fonty, analytika). Vkládá ji `config/csp.ts`; vývojový server má uvolněnou variantu (viz `decisions.md`), proto se bezpečnost ověřuje na buildu. Styly patří do CSS souborů, inline `style` v HTML politika zablokuje.
4. Obsah souboru se vykresluje jen jako text (žádné `innerHTML`, `dangerouslySetInnerHTML`). Vstup se celý zkontroluje; neplatný soubor se odmítne srozumitelnou chybou.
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
  model/         typy, ukázková data, formát textů, příbuzní, rozvržení, výpočet pohledu, kontrola a zápis
                 formátu souboru, pravidla vztahů, přidání osoby (bez UI); (plán) úpravy a vztahy
  io/            čtení a stažení souboru; (plán) šifrování
examples/        smyšlené zkušební soubory pro ruční scénáře
docs/ai/         dokumentace pro AI
docs/stories/    user stories s AC a výsledky testů
```
Zásada: logika (model, io) je nezávislá na UI a pokrytá unit testy.

## Otevření a uložení souboru
`File` → `readFamilyFile` (`io/readFile.ts`: nejvýše 5 MB, UTF-8 s BOM i bez, `JSON.parse`) → `parseFamily` (`model/parse.ts`: struktura, neznámé položky, id a odkazy) → `checkRelations` (`model/rules.ts`) → `loadTree`. Spojuje to `openFamily` (`ui/treeState.ts`).

- Zobrazený strom se nahradí jen po úspěchu celého řetězce. `App` pak dá `TreeContent` nový `key`, takže výběr osoby, pohled i odsazení panelu začnou znovu.
- Najednou se připravuje jen jeden strom (`oneAtATime`): během startu, otevírání a přidávání jsou „Nový rodokmen“, „Otevřít soubor“ a „Přidat osobu“ vypnuté (`aria-disabled`, aby tlačítko neztratilo fokus; klik se ignoruje).
- Chyby jsou kódy s údaji (bez textů); českou větu skládá `ui/errorMessage.ts`. Chyby dekodéru a `JSON.parse` se nezobrazují ani nelogují.
- Hlášení leží nad stránkou (mimo tok), aby nezměnilo velikost plochy a nepohnulo stromem.
- `checkRelations` vrací id dotčené osoby, takže ho mohou použít i úpravy (006). Řetězy partnerů (`partnerChains`) sdílí s rozvržením; test ověřuje, že kontrolu projde právě to, co jde rozvrhnout.
- Uložení (`io/saveFile.ts`): `serializeFamily` → `Blob` → odkaz s `download`. Pořadí polí určuje `model/fields.ts`; prázdná pole se při čtení vypouštějí.

## Přidání osoby a neuložené změny
Formulář (`ui/PersonForm.tsx`) → `addToTree` (`ui/treeState.ts`) → `addPerson` (`model/addPerson.ts`: oříznutí, převod data, id z `crypto.randomUUID()`, limity) → `layoutTree` → `addedShown`. Nový rodokmen je totéž bez předchozích dat.

- Jako u otevření se zobrazené nemění, dokud neprojde celý řetězec; formulář zůstane vyplněný a ukáže důvod.
- Limity (`MAX_PERSONS`, `MAX_BYTES` v `model/parse.ts`) jsou stejné jako při čtení; velikost se měří na výstupu `serializeFamily`, aby aplikace nevytvořila soubor, který sama neotevře.
- Co je zobrazené a zda je to uložené, drží jeden objekt `Shown` s čistými přechody (`ui/shown.ts`). Přidání do stejného stromu nemění jeho `id`, takže `TreeView` si pamatuje pohled; nový rodokmen a otevření souboru `id` mění.
- Přidanou osobu dostane `TreeView` jako `added`, otevře její detail a ukáže kartu vedle panelu: nastavené přiblížení zůstává (jen se posune), v režimu „celý strom“ se strom vejde do nezakryté části.
- Formulář je modální `<dialog>`: stránka pod ním je nedostupná, klik vedle ho nezavře, Esc obsluhuje aplikace (prohlížeč by ho při opakování zavřel bez dotazu). Nic se neodesílá (`preventDefault`), pole nemají doplňování ani kontrolu pravopisu.
- Dotazy na zahození jsou `window.confirm`; u otevření až po úspěšné kontrole souboru. Varování při zavření stránky (`ui/unload.ts`) je zapnuté jen při neuložených změnách nebo vyplněném formuláři.

## Tok dat při zobrazení
Ukázka (`sampleFamily`) nebo data ze souboru → `loadTree` → `layoutTree` (bloky partnerů, generace, graf pro ELK) → `TreeLayout` (polohy karet a lomené čáry) → `TreeDrawing`. Pohled (`View`: posun a měřítko) drží `TreeView` a mění ho čisté funkce z `viewport.ts`; `null` znamená „celý strom“. Přibližování i oddalování drží bod pod ukazatelem. Omezuje se jen měřítko (od „celý strom“ po 2×), poloha ne.

- ELK dostává jen pořadová id a rozměry, žádná data ze souboru.
- Partneři (řetěz) jsou pro ELK jeden uzel s pevnými porty: nahoře pro rodiče každé osoby, dole pro děti každého partnerství.
- Partnerství s biologickými i adoptovanými dětmi má dva začátky čar, aby plný kmen nepřekryl přerušovanou čáru.
- Rozvržení odmítne (chyba) tři a více partnerů, kruh partnerů, zdvojenou dvojici, cyklus předků a řetěz partnerů, v němž je jeden potomkem druhého (např. vztah s matkou i s její dcerou). Chyba se neloguje, mohla by obsahovat data.
- Výpočet běží v hlavním vlákně a s počtem osob rychle roste (řádově 100 osob pod 1 s, 200 osob přes 10 s).
- Rozvržení se počítá jen při načtení; posun a zoom mění jen `transform` (kresba je `memo`).

## Detail osoby
`TreeView` drží vybranou osobu jen v paměti a vykresluje `PersonPanel`; příbuzné mu skládá čistá funkce `relativesOf` (`model/relatives.ts`).

- **Klik a tažení:** plocha zachytává ukazatel, proto se karta (`data-person`) určí už při stisku a o kliku se rozhodne při puštění (`input.ts`). Do 5 px se strom nehýbe.
- Panel je **sourozenec** plochy stromu, ne potomek, takže kolečko, tažení a klávesy v něm strom neovládají. Překrývá jeho pravou část; „nezakrytá část“ = šířka plochy minus šířka panelu.
- Otevření a zavření panelu strom nepřepočítá. Šířka panelu se pro „celý strom“ zapamatuje ve chvíli, kdy o něj uživatel požádá, a přepočítá se až při změně velikosti okna. Nejmenší měřítko je „celý strom“ v právě nezakryté části.
- Rámeček vybrané karty je samostatný `rect` nad kresbou, kresba stromu se kvůli němu nepřekresluje.

Servery `dev` (port 5173) a `preview` (4173) poslouchají jen na `localhost` a při obsazeném portu skončí chybou.
