# Architektura a bezpečnost

> Stav: aplikace zobrazuje ukázkový strom nebo otevřený soubor s posunem a přiblížením (002), detail osoby ke čtení (003), umí soubor otevřít a uložit jako nešifrovaný JSON (004), založit nový rodokmen a přidat osobu bez vztahů (005), osobu upravit a smazat a z detailu jí přidat rodiče, partnera nebo dítě (006), existující vazby rušit, upravit datum sňatku a typ dítěte (014) a propojit dvě osoby, které už ve stromu jsou (015). Soubor se ukládá zašifrovaný heslem (007). Ovládání je v jedné liště s nabídkou „Soubor“, přiblížení v rohu plochy (018). Osobu lze najít podle jména nebo rodného příjmení (008, 017) a nechat si ji ukázat uprostřed stromu. Osoba smí mít libovolný počet partnerů (011). Osoba může mít rodné příjmení (017): je ve formuláři, v detailu a v seznamech osob, na kartě ve stromu ne. Ovládání je v jedné liště s nabídkou „Soubor“, přiblížení v rohu plochy a legenda v hlavičce (018). Aktualizuj po každém přískoku.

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
1. Soubor na disku je **šifrovaný** (`io/crypto.ts`): AES-256-GCM, klíč z hesla přes PBKDF2-SHA256 (600 000 iterací), nová sůl i IV při každém uložení, hlavička souboru jako AAD. Web Crypto API, žádná vlastní kryptografie. Nešifrovaný `*.json` vznikne jen přes „Uložit bez šifrování“ po potvrzení varování (rozhodnutí uživatele).
2. Zapomenuté heslo nejde obnovit (zdokumentovat uživateli v aplikaci).
3. CSP (meta tag, GitHub Pages neumí hlavičky): `default-src 'self'; connect-src 'none'; script-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'`. Žádné cizí zdroje (CDN, fonty, analytika). Vkládá ji `config/csp.ts`; vývojový server má uvolněnou variantu (viz `decisions.md`), proto se bezpečnost ověřuje na buildu. Styly patří do CSS souborů, inline `style` v HTML politika zablokuje.
4. Obsah souboru se vykresluje jen jako text (žádné `innerHTML`, `dangerouslySetInnerHTML`). Vstup se celý zkontroluje; neplatný soubor se odmítne srozumitelnou chybou.
5. Heslo ani rozšifrovaná data se nelogují, neukládají do `localStorage`/URL a neposílají po síti. Text hesla žije jen v otevřeném dialogu; pamatuje se neexportovatelný `CryptoKey`. Pole hesla nejsou ve `<form>` a nemají `name`.
6. Heslo nemá žádná pravidla ani kontrolu síly, jen nesmí být prázdné (rozhodnutí uživatele).
7. V repozitáři jsou jen smyšlená ukázková data.
8. Závislosti držet minimální a pevně zamčené (lockfile); každou novou závislost zdůvodnit v `decisions.md`.

## Struktura
```
index.html       vstupní stránka (bez CSP, tu doplňuje Vite plugin)
public/          statické soubory (ikona)
config/          Vite pluginy: CSP, kontrola obsazeného portu (+ testy)
src/
  main.tsx       připojení Reactu do stránky
  ui/            React komponenty, vyhodnocení kláves, kolečka a ukazatele (input.ts), texty (strings.ts), styly
  model/         typy, ukázková data, formát textů, hledání podle jména, příbuzní, rozvržení, výpočet pohledu, kontrola a zápis
                 formátu souboru, pravidla vztahů, přidání, úprava a smazání osoby, přidání
                 příbuzného, změny existujících vazeb, propojení existujících osob (bez UI)
  io/            čtení a stažení souboru, šifrování
examples/        smyšlené zkušební soubory pro ruční scénáře
docs/ai/         dokumentace pro AI
docs/stories/    user stories s AC a výsledky testů
```
Zásada: logika (model, io) je nezávislá na UI a pokrytá unit testy.

## Lišta a nabídka „Soubor“
`App` drží jedinou lištu (`.toolbar`): `FileBar` (nabídka „Soubor“ a tlačítko „Uložit soubor“; uložení je i položkou nabídky se stejným `onSave`), „Přidat osobu“ a hledání. Hledání je v liště jen se zobrazeným stromem. Legenda (`ui/Legend.tsx`) je v hlavičce vždy, bez stromu neviditelná (`visibility: hidden`), aby se lišta po přípravě stromu neposunula.

- Lišta je mimo `TreeContent` (ten má `key={shown.id}`), aby její tlačítka po otevření souboru neztratila fokus.
- Co lišta potřebuje od stromu, dostane přes `ref` (`TreeHandle` v `ui/TreeView.tsx`: `goTo`, `closeDetail`). Hledání má `key={shown.id}`, takže se s novým stromem vymaže.
- Nabídka je vzor menu button: položky mají `tabIndex={-1}`, klávesy řeší čistá funkce `menuKey` (`ui/menuState.ts`), Enter a mezerník na tlačítku se poznají jako klik bez počtu kliknutí. Klik mimo ji zavře (`pointerdown` na dokumentu), otevřená zůstává jen po dobu výběru.
- Zavřená nabídka je v HTML s atributem `hidden`. Pole `input[type=file]` leží mimo ni.
- Před akcí z nabídky dostane fokus tlačítko „Soubor“ a to se předává jako `opener`; dialogy tak fokus vrací na něj. `click()` na poli souboru i stažení běží dál přímo z kliknutí.
- Escape na tlačítku se zavřenou nabídkou zavře detail osoby (lišta není potomkem `.workspace`).
- Tlačítka „+“, „−“ a „celý strom“ jsou v `TreeView` sourozenci plochy `.stage` (uvnitř by je zachytilo tažení) v levém dolním rohu; hlášení o chybě leží nad nimi.

## Otevření a uložení souboru
`File` → `readFamilyFile` (`io/readFile.ts`: nejvýše 5 MB, u šifrovaného plus 58 bajtů obalu; šifrovaný se pozná podle obsahu a nejdřív rozšifruje; UTF-8 s BOM i bez, `JSON.parse`, kontrola dvakrát zapsané položky v `io/duplicateKey.ts`, protože `JSON.parse` si potichu nechá jen poslední) → `parseFamily` (`model/parse.ts`: struktura, neznámé položky, id a odkazy) → `checkRelations` (`model/rules.ts`) → `loadTree`. Spojuje to `openFamily` (`ui/treeState.ts`).

- „Přidat osobu“ (`ui/AddPersonButton.tsx`) je v liště i bez vykresleného stromu (příprava, chyba rozvržení).
- Zobrazený strom se nahradí jen po úspěchu celého řetězce. `App` pak dá `TreeContent` nový `key`, takže výběr osoby, pohled i odsazení panelu začnou znovu.
- Najednou se připravuje jen jeden strom (`oneAtATime`): během startu, otevírání a přidávání jsou „Nový rodokmen“, „Otevřít soubor“ a „Přidat osobu“ vypnuté (`aria-disabled`, aby tlačítko neztratilo fokus; klik se ignoruje).
- Chyby jsou kódy s údaji (bez textů); českou větu skládá `ui/errorMessage.ts`. Chyby dekodéru a `JSON.parse` se nezobrazují ani nelogují.
- Hlášení leží nad stránkou (mimo tok), aby nezměnilo velikost plochy a nepohnulo stromem.
- `checkRelations` vrací id dotčené osoby; používá ho i přidání příbuzného. Skupiny partnerů (`partnerGroups`) a hledání kruhu (`ringMember`) sdílí s rozvržením; test ověřuje, že kontrolu projde právě to, co jde rozvrhnout.
- Uložení (`io/saveFile.ts`): `serializeFamily` → (šifrování a zkušební rozšifrování s porovnáním) → `Blob` → odkaz s `download`. Název: otevřený bez `.json`/`.rodokmen` a s novou příponou. Pořadí polí určuje `model/fields.ts`; prázdná pole se při čtení vypouštějí. Jen když by odsazený soubor přesáhl 5 MB, zapíše se bez mezer, aby šel vždy otevřít; limit všech úprav se měří na tomtéž výstupu (`fitsInFile`).

## Heslo
- `openFamily` bez klíče vrátí u šifrovaného souboru kód `passwordNeeded`; `App` otevře dialog a zavolá ji znovu s klíčem. `wrongPassword` zůstává v dialogu, ostatní chyby jdou do hlášení. Dotaz na zahození změn je až po všech kontrolách.
- Vady hlavičky (`headerError`) se hlásí bez dotazu na heslo.
- Klíč je `Shown.passwordKey`, takže zanikne s výměnou stromu (nový, jiný soubor) i obnovením stránky. Zapamatuje se až po úspěšném stažení.
- `ui/PasswordDialog.tsx` (nastavení, změna, otevření) stojí na `FormDialog` s `noForm`: bez `<form>`, Enter obsluhuje dialog. Pravidla hesla jsou v `ui/password.ts`.
- Šifrování běží pod stejným zámkem jako ostatní akce, data se mezitím nezmění. Selže-li cokoli, nic se nestáhne a změny zůstanou neuložené.

## Přidání osoby a neuložené změny
Formulář (`ui/PersonForm.tsx`) → `addToTree` (`ui/treeState.ts`) → `addPerson` (`model/addPerson.ts`: oříznutí, převod data, id z `crypto.randomUUID()`, limity) → `layoutTree` → `addedShown`. Nový rodokmen je totéž bez předchozích dat.

- Jako u otevření se zobrazené nemění, dokud neprojde celý řetězec; formulář zůstane vyplněný a ukáže důvod.
- Limity (`MAX_PERSONS`, `MAX_BYTES` v `model/parse.ts`) jsou stejné jako při čtení; velikost se měří na výstupu `serializeFamily`, aby aplikace nevytvořila soubor, který sama neotevře.
- Co je zobrazené a zda je to uložené, drží jeden objekt `Shown` s čistými přechody (`ui/shown.ts`). Přidání do stejného stromu nemění jeho `id`, takže `TreeView` si pamatuje pohled; nový rodokmen a otevření souboru `id` mění.
- Přidanou osobu dostane `TreeView` jako `added`, otevře její detail a ukáže kartu vedle panelu: nastavené přiblížení zůstává (jen se posune), v režimu „celý strom“ se strom vejde do nezakryté části.
- Formulář je modální `<dialog>`: stránka pod ním je nedostupná, klik vedle ho nezavře, Esc obsluhuje aplikace (prohlížeč by ho při opakování zavřel bez dotazu). Nic se neodesílá (`preventDefault`), pole nemají doplňování ani kontrolu pravopisu.
- Dotazy na zahození jsou dialogy aplikace (viz „Dotazy a upozornění“); u otevření až po úspěšné kontrole souboru. Varování při zavření stránky (`ui/unload.ts`) je zapnuté jen při neuložených změnách nebo vyplněném formuláři.

## Úprava, smazání a příbuzní
Tlačítka jsou v `PersonPanel` (rozhraní `PersonActions`; „Upravit“ a „Smazat“ nahoře, přidání v sekcích „Rodiče“, „Partneři“ a „Děti“, které se ukazují vždy; děti jsou seskupené podle partnerství, tedy podle druhého rodiče), akce skládá `App`; všechny běží pod stejným zámkem jako otevření souboru.

- **Úprava** (`model/updatePerson.ts`): formulář dostane hodnoty osoby (`toInput`, data česky) a při potvrzení se porovnají s nimi. Mění se jen rozdílná pole, ostatní zůstanou bajt po bajtu, i kdyby je formulář jinak ořízl nebo převedl. Rozvržení nezávisí na údajích osob, takže se nepřepočítává a strom se nepohne.
- **Smazání** (`model/deletePerson.ts`): upraví jen partnerství, kterých se osoba týká. Po překreslení `TreeView` zavře detail ve stejném vykreslení, v němž osoba zmizí z dat (panel ji jinak nenajde), ponechá nastavené měřítko s aspoň jednou viditelnou kartou (`keepOneVisible`) a přesune fokus na plochu.
- **Příbuzní** (`model/addRelative.ts`): `relationOptions` říká, co lze přidat a proč ne (používá panel i formulář), `addRelative` vytvoří osobu přes `addPerson`, upraví partnerství a výsledek ověří `checkRelations`. Nedostupná tlačítka a volby mají `aria-disabled`, aby šly dosáhnout klávesnicí, a důvod vedle sebe jako text.
- Po přidání příbuzného zůstává vybraná původní osoba (`Shown.kept` jen udrží její kartu v pohledu), takže se fokus vrátí na tlačítko, které formulář otevřelo.

## Změny existujících vazeb
Ovládací prvky jsou v `PersonPanel` u rodiče, dítěte, partnera a skupiny rodičů (odebrání a zrušení je „×“ u jména); nedostupné mají důvod jako text (jako u přidání příbuzných).

- `model/editRelations.ts`: `removeParent` (stejná akce z detailu dítěte i rodiče), `dissolvePartnership`, `changeChildType`, `setMarriageDate`. Vstup nemění; výsledek projde `checkRelations` a `fitsInFile`.
- `relateInTree` (`ui/treeState.ts`) změnu znovu rozvrhne. Datum sňatku mění rozvržení jen tehdy, když má někdo tři a více partnerů (stojí podle data, `orderedByDate`); jinak se strom nepřepočítává; rozhoduje o tom `marryInTree` v témže souboru.
- Dotazy před odebráním a zrušením skládá `ui/relationTexts.ts`, ptá se dialog aplikace; po odmítnutí se nic nestane.
- `Shown.kept` říká, čí karta má po změně zůstat v pohledu; s `heading` dostane `TreeView` nový výběr, a tím jde fokus na nadpis detailu (tlačítko, které ho mělo, mohlo zmizet), s `still` se jen posune zakrytá karta.
- Formulář data sňatku (`ui/MarriageForm.tsx`) a formulář osoby sdílejí rámec `ui/FormDialog.tsx` (modální dialog, Esc, dotaz na zahození, návrat fokusu). Fokus se vrací až po překreslení stránky, protože partnerství se řadí podle data a tlačítko se může přesunout.

## Dotazy a upozornění
Místo oken prohlížeče má aplikace vlastní dialog (`ui/QuestionDialog.tsx`), nejvýš jeden najednou.

- `ui/prompts.ts`: `createPrompts` vrací `ask(prompt, returnTo?): Promise<boolean>`. Odpověď platí jen první; další dotaz, dokud je jeden otevřený, se odmítne (`false`). Upozornění (`notify`) je dotaz bez potvrzovacího tlačítka. Titulky a popisky jsou v `ui/questions.ts`. Bez DOM jde dialog nahradit (`vi.mock('./useDialogs')`).
- `App` klade dotaz i provádí akci pod jedním zámkem (`confirmed`); `busy` se zapíná až po potvrzení (u otevření souboru už běží, dialog na něm nezávisí). Po odpovědi se čte `latest.current` a ověří, že osoba nebo vazba stále existuje. Mezi potvrzením a stažením souboru se na nic nečeká.
- Formuláře dostávají `ask` přes `AskContext`; dialog dotazu je v Reactu sourozenec formuláře, takže jeho události do formuláře nebublají. Formulář zavřený prohlížečem se během dotazu znovu neotvírá, až po odpovědi.
- Fokus: po otevření na bezpečném tlačítku, po zavření na `returnTo` (jinak na prvek, který ho měl). Cíl po provedené akci ho nastaví až potom. Po hesle k souboru se jako `returnTo` předává „Otevřít soubor“.
- Proti náhodě: opakování držené klávesy se zahodí, klik na potvrzení do 500 ms od otevření nebo jako součást dvojkliku se ignoruje; držený Esc nezavře ani detail pod dialogem.

## Propojení existujících osob
Formulář příbuzného (`ui/PersonForm.tsx`) přepíná mezi novou osobou a osobou ze stromu (`ui/LinkFields.tsx`, seznam `ui/personChoices.ts`).

- `model/unions.ts`: společné pomocné funkce pro partnerství (nové id, prázdné partnerství, zařazení k dětem bez druhého rodiče); používají je `addRelative`, `linkRelative` a `editRelations`.
- `model/linkRelative.ts`: vrátí buď nová data, nebo kód důvodu s dotčenými osobami; výsledek projde `checkRelations` a `fitsInFile`. Stejná funkce slouží pro okamžité zobrazení důvodu i pro provedení, takže se neliší.
- `ui/linking.ts` z ní skládá, co formulář ukazuje (důvod, druhý rodič, noví partneři, datum, dané „S kým“); větu důvodu tvoří `linkReason` v `ui/relationTexts.ts`.
- `relationOptions` popisuje, co jde pro **novou** osobu. Pro existující platí jen `twoParents` (rodič) a dva partneři (tlačítko „Přidat partnera“); ostatní posoudí `linkRelative` pro zvolenou osobu.
- Po propojení `linkedShown`: detail zůstává, fokus se vrací na tlačítko v sekci, ukázka je „Upravená“.

## Tok dat při zobrazení
Ukázka (`sampleFamily`) nebo data ze souboru → `loadTree` → `layoutTree` (skupiny partnerů a jejich pořadí v řadě, generace, graf pro ELK) → `TreeLayout` (polohy karet a lomené čáry) → `TreeDrawing`. Pohled (`View`: posun a měřítko) drží `TreeView` a mění ho čisté funkce z `viewport.ts`; `null` znamená „celý strom“. Přibližování i oddalování drží bod pod ukazatelem. Omezuje se jen měřítko (od „celý strom“ po 2×), poloha ne.

- ELK dostává jen pořadová id a rozměry, žádná data ze souboru.
- Partneři (celá souvislá skupina) jsou pro ELK jeden uzel s pevnými porty: nahoře pro rodiče každé osoby, dole pro děti každého partnerství.
- Pořadí v řadě (`model/partnerRow.ts`): řetěz (každý nejvýše dva partneři) stojí v pořadí řetězu. Jinak je uprostřed osoba s nejvíce partnery (při shodě první v datech), partneři se kolem ní střídají podle data sňatku (vlevo, vpravo, …) a za každým partnerem stojí směrem ven ti, které si přivádí. Čáry mezi partnery se tak jen vnořují. Druhá osoba se třemi a více partnery, která není vedle té prostřední, drží pořadí podle data, jen partner, přes kterého je připojena, může být mimo pořadí.
- Partneři, kteří nestojí vedle sebe, jsou spojeni čarou pod kartami ve vlastní úrovni (`LEVEL_STEP`; širší čára je pod užšími, které překlenuje). Konce čar a začátky čar k dětem pod takovou kartou mají každý vlastní místo; děti vzdálené dvojice vedou od partnera s menším počtem partnerství. Všechny bloky jsou stejně vysoké (ELK by jinak posunul karty v řadě) a výšku přidávají jen tehdy, když taková čára ve stromu je. Kde budou kroužky, určuje rozvržení (`Link.rings`): na nejdelším úseku, který nic nekříží.
- Partnerství s biologickými i adoptovanými dětmi má dva začátky čar, aby plný kmen nepřekryl přerušovanou čáru.
- Rozvržení odmítne (chyba) kruh partnerů, zdvojenou dvojici, cyklus předků a skupinu partnerů, v níž je jeden potomkem druhého (např. vztah s matkou i s její dcerou). Chyba se neloguje, mohla by obsahovat data.
- Výpočet běží v hlavním vlákně a s počtem osob rychle roste (řádově 100 osob pod 1 s, 200 osob přes 10 s).
- Rozvržení se počítá jen při načtení; posun a zoom mění jen `transform` (kresba je `memo`) a polohu teček podkladu (`ui/dotGrid.ts`, SVG `pattern` v souřadnicích obrazovky; u malého měřítka se rozteč zdvojuje).
- Zaoblení kolen a „můstky“ přidává až kreslení (`ui/linkPath.ts`), body z rozvržení se nemění. Koleno zabere nejvýš polovinu sousedních úseků. Kde se kříží čáry dvou různých partnerství, vodorovná má oblouček nad svislou; čáry téhož partnerství se považují za spoj. Snubní kroužky se kreslí jen na čáry mezi partnery (`Link` bez `childId`), jejichž partnerství má `married`; rozhoduje o tom `TreeDrawing` podle dat, protože datum sňatku rozvržení nepřepočítává.

## Detail osoby
`TreeView` drží vybranou osobu jen v paměti a vykresluje `PersonPanel`; příbuzné mu skládá čistá funkce `relativesOf` (`model/relatives.ts`).

- **Klik a tažení:** plocha zachytává ukazatel, proto se karta (`data-person`) určí už při stisku a o kliku se rozhodne při puštění (`input.ts`). Do 5 px se strom nehýbe.
- Panel je **sourozenec** plochy stromu, ne potomek, takže kolečko, tažení a klávesy v něm strom neovládají. Překrývá jeho pravou část; „nezakrytá část“ = šířka plochy minus šířka panelu.
- Otevření a zavření panelu strom nepřepočítá. Šířka panelu se pro „celý strom“ zapamatuje ve chvíli, kdy o něj uživatel požádá, a přepočítá se až při změně velikosti okna. Nejmenší měřítko je „celý strom“ v právě nezakryté části.
- Rámeček vybrané karty je samostatný `rect` nad kresbou, kresba stromu se kvůli němu nepřekresluje.

## Vyhledávání osoby
`ui/PersonSearch.tsx` (pole a seznam, vzor combobox/listbox) stojí na konci lišty; vybranou osobu předá `App` do `goTo` stromu.

- `model/search.ts`: `createSearch(persons)` jednou připraví jména (jméno, příjmení a rodné příjmení) bez diakritiky a velikosti písmen (jméno ze souboru může mít megabajty) a vrátí funkci, která pro text dá id vyhovujících, nebo `null`, není-li co hledat.
- Položky (popis, řazení, číslování shodných) jsou `personChoices` bez vyloučené osoby, sdílené s formulářem vazby; za jménem mají „(roz. …)“ (nejvýš 40 znaků). Jinde (karty, nadpisy, dotazy) zůstává `fullName` bez rodného příjmení. Číslují se mezi všemi, takže se číslo při psaní nemění. Ukáže se nejvýš 20.
- Chování pole a kláves jsou čisté funkce v `ui/searchState.ts`; seznam (`SearchPopup`) je zobrazovací komponenta, aby šly testovat bez DOM.
- Seznam leží nad stránkou (`position: absolute`), takže nemění velikost plochy. Stisk myši v něm nebere poli fokus, jinak by zmizel dřív, než dojde klik. `SearchPopup` mu omezuje výšku na místo v okně pod polem a posune ho doleva (`popupShift`), aby stránka nedostala posuvník.
- Pole není potomkem plochy ani `.workspace`, takže jeho klávesy strom neovládají a Esc nezavře detail.
- `goTo` otevře detail jako klik na příbuzného a pohled nastaví přes `centerOn` (`model/viewport.ts`): střed karty doprostřed nezakryté části, měřítko aspoň 1.
- Text žije jen ve stavu komponenty; s novým `id` zobrazeného stromu (otevření, nový rodokmen) zanikne.

Servery `dev` (port 5173) a `preview` (4173) poslouchají jen na `localhost` a při obsazeném portu skončí chybou.
