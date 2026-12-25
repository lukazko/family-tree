# Story 005 – Založení nového rodokmenu a přidání osoby

**Stav:** hotovo
**Větev:** `story/005-new-tree-add-person`
**Implementátor / recenzent:** developer-a / developer-b

## Příběh
Jako uživatel chci založit vlastní rodokmen a přidávat do něj osoby, abych ho mohl začít plnit, uložit a později se k němu vrátit.

## Rozsah
V přískoku:
- tlačítko „Nový rodokmen“ (začíná formulářem první osoby),
- tlačítko „Přidat osobu“ s formulářem; funguje u nového, otevřeného i ukázkového stromu,
- nová osoba se hned objeví ve stromu jako samostatná karta bez vztahů,
- ochrana neuložené práce (nový strom, otevření souboru, zavření nebo obnovení stránky, zahození rozepsaného formuláře).

**Není v přískoku:**
- **patří do 006:** úprava a smazání osoby (i té právě přidané), přidání rodiče, partnera nebo dítěte, jakékoli vytváření, změna nebo rušení vztahů, datum sňatku,
- šifrování (007), vyhledávání (008), zrychlení rozvržení (012),
- vrácení poslední akce, automatické ukládání a obnova rozpracovaných dat, kontrola duplicitních osob, ověřování správnosti data (např. 31. 2. nebo úmrtí před narozením), ruční umisťování karet.

Hranice vůči 006: po 005 lze rodinu jen **naplnit osobami**; vztahy mezi nově přidanými osobami vytvořit nejde.

## Pravidla chování
Body „(K1)“ až „(K5)“ odpovídají rozhodnutí uživatele (viz „Body k rozhodnutí“).

**Nový rodokmen**
- „Nový rodokmen“ otevře formulář první osoby. Zobrazený strom se nahradí teprve potvrzením formuláře; „Zrušit“ nechá vše, jak bylo. Prázdný strom bez osoby proto nevznikne (formát souboru vyžaduje aspoň jednu osobu).
- Po potvrzení je ve stromu jen nová osoba, nad stromem text `Nový rodokmen` a uložení nabídne název `rodokmen.json`.
- Po spuštění a obnovení stránky se dál zobrazí ukázkový strom.

**Formulář**
- Je to okno nad stránkou; dokud je otevřené, strom ani tlačítka pod ním nejdou ovládat. Klik mimo okno ho nezavře.
- Pole (K1): jméno, příjmení, pohlaví (neuvedeno / muž / žena, výchozí neuvedeno), narození (datum, místo), úmrtí (datum, místo), povolání, poznámky (víceřádkové).
- Povinné (K2): jméno nebo příjmení. Mezery na začátku a konci se oříznou; pole jen z mezer je prázdné.
- Datum (K3): u polí je nápověda `např. 2. 4. 1915, 5/1921, 1921, asi 1890`. Rozpoznaný tvar se uloží ve formátu aplikace (`1915-04-02`, `1921-05`, `1921`, `about 1890`; `asi` lze spojit s kterýmkoli z nich). Jiný text se uloží beze změny, jen oříznutý.
- Tlačítka „Přidat“ a „Zrušit“. Enter v jednořádkovém poli přidá, v poznámkách odřádkuje. Esc znamená „Zrušit“.
- „Zrušit“ u vyplněného formuláře se nejdřív zeptá, zda rozepsanou osobu zahodit; u prázdného zavře hned.
- Ve formuláři je upozornění, že soubor není šifrovaný a patří do něj zatím jen smyšlené údaje.

**Po přidání**
- Osoba se přidá na konec seznamu s novým jedinečným id, vztahy ani ostatní osoby se nemění.
- Strom se překreslí, otevře se detail nové osoby a její karta je celá vidět vedle panelu. Přiblížení, které si uživatel nastavil, se nemění.
- Dokud se strom připravuje (při startu, otevírání souboru, přidávání), nelze spustit další „Nový rodokmen“, „Otevřít soubor“ ani „Přidat osobu“ a nelze přidat tutéž osobu dvakrát.
- Osoba, se kterou by strom přesáhl 1000 osob nebo uložený soubor 5 MB, se nepřidá; formulář zůstane vyplněný a řekne proč. Aplikace tak přidáním nevytvoří soubor, který sama neotevře.

**Neuložené změny (K4)**
- Změnou je přidání osoby (i založení nového rodokmenu). Dokud není uložena, je nad stromem vidět `Neuložené změny`.
- „Uložit soubor“ tento stav zruší. Aplikace nepozná, zda uživatel stažení v prohlížeči nezrušil.
- „Nový rodokmen“ se při neuložených změnách nejdřív zeptá, zda je zahodit.
- „Otevřít soubor“ se zeptá až po výběru a úspěšné kontrole souboru, těsně před nahrazením stromu. Vadný soubor jen ohlásí chybu.
- Zavření nebo obnovení stránky s neuloženými změnami či vyplněným formulářem vyvolá varování prohlížeče (jeho text určuje prohlížeč).
- Bez neuložených změn se aplikace na nic neptá.

## Akceptační kritéria

**Nový rodokmen**
- AC1: „Nový rodokmen“ otevře prázdný formulář; po „Zrušit“ je strom, poloha, měřítko, detail i text o zdroji beze změny.
- AC2: Po potvrzení první osoby je ve stromu jediná karta, nad ním `Nový rodokmen` a `Neuložené změny`, detail ukazuje zadané údaje a žádná předchozí osoba nezůstala.

**Přidání osoby**
- AC3: „Přidat osobu“ u ukázkového, otevřeného i nového stromu přidá právě jednu kartu; dosavadní osoby, jejich údaje a vztahy se nezmění a karty se nepřekrývají.
- AC4: Po přidání je otevřený detail nové osoby a její karta je celá vidět mimo panel; po předchozím ručním nastavení přiblížení zůstane měřítko stejné.
- AC5: Všechna vyplněná pole (K1) jsou v detailu; prázdná se nezobrazí a v uloženém souboru nejsou.
- AC6: Bez jména i příjmení (i jen s mezerami) se nic nepřidá, formulář zůstane otevřený s českým vysvětlením; samotné jméno nebo samotné příjmení stačí.
- AC7: Data se převedou takto: `2. 4. 1915` (i `2.4.1915`) → `1915-04-02`, `5/1921` → `1921-05`, `1921` → `1921`, `asi 1890` → `about 1890`, `1915-04-02` beze změny; karta ukazuje rok. `jaro 1920`, `13/1921` a `32. 1. 1920` se uloží a zobrazí doslova.
- AC8: Formulář lze celý ovládat klávesnicí, pole mají popisky, po otevření je fokus v prvním poli a po zavření bez přidání na tlačítku, které ho otevřelo. Chybu formuláře oznámí i čtečka obrazovky.
- AC9: „Zrušit“ i Esc u vyplněného formuláře se zeptají; odmítnutí zahození ponechá všechny vyplněné hodnoty. Klik mimo okno nic neudělá.
- AC10: Dvojí rychlé potvrzení přidá jen jednu osobu.
- AC11: Do stromu s 1000 osobami nebo přes velikost 5 MB uložený soubor nelze osobu přidat; hlášení je srozumitelné, vyplněné údaje zůstanou a strom se nezmění.

**Uložení a neuložené změny**
- AC12: Uložený soubor s přidanými osobami jde otevřít a ukáže stejné osoby a údaje; opakované uložení dá totožný soubor. `version` zůstává 1.
- AC13: `Neuložené změny` se objeví po přidání a zmizí po „Uložit soubor“ nebo po otevření jiného souboru.
- AC14: S neuloženými změnami se „Nový rodokmen“ i „Otevřít soubor“ zeptají; při odmítnutí zůstane strom i neuložené změny, při souhlasu se pokračuje. Bez změn se neptají.
- AC15: Otevření vadného souboru při neuložených změnách jen ohlásí chybu, na nic se neptá a nic nezmění.
- AC16: Zavření i obnovení stránky s neuloženými změnami nebo vyplněným formulářem vyvolá varování prohlížeče; po uložení a u nezměněného stromu ne.

**Bezpečnost a kvalita**
- AC17: Zadané texty (např. `<img src=x onerror=alert(1)>`) se na kartě, v detailu i po uložení a otevření zobrazují jen doslova.
- AC18: Na adrese z `preview` není při zakládání a přidávání chyba ani porušení CSP, neodejde požadavek mimo `localhost:4173`, adresa se nemění, `localStorage` a `sessionStorage` zůstanou prázdné a pole formuláře mají vypnuté doplňování i kontrolu pravopisu.
- AC19: `npm run lint`, `typecheck`, `test` a `build` projdou; nepřibyla závislost.
- AC20: `architecture.md`, `data-model.md`, `decisions.md` a `backlog.md` odpovídají stavu.

## Testovací scénáře

### Pro testera
1. **Testy modelu** (AC3, AC5, AC7, AC12): přidání osoby nemění vstupní data, id je jedinečné i vůči otevřenému souboru, ořezání a vypouštění prázdných polí, tabulka převodu dat včetně neplatných tvarů, uložení a zpětné načtení přes `parseFamily`.
2. **Limity** (AC11): soubor s 1000 osobami bez vazeb → přidání odmítnuto; s 999 → projde a uložený soubor se otevře. Soubor těsně pod 5 MB nebo dlouhá vložená poznámka → odmítnuto.
3. **Prohlížeč:** všechny scénáře pro uživatele, navíc dvojklik na „Přidat“ (AC10), klávesnice a fokus (AC8), konzole, síť a úložiště (AC18).
4. **Souběh:** během přípravy stromu (soubor s 200 osobami) nelze spustit další akci; po chybě rozvržení (test) zůstanou data i formulář.
5. **Rozvržení:** nový rodokmen s 20 osobami bez vazeb a ukázka s 5 přidanými osobami → všechny karty, žádný překryv; změřit dobu překreslení po přidání do ukázky.
6. **Regrese** (stories 002–004): posun, přiblížení, detail, otevření a uložení. AC19, AC20 příkazy a čtením souborů.

### Pro uživatele
V PowerShellu (pokud odmítne `npm`, pište `npm.cmd`):

```powershell
cd c:\Users\lukas\github-local\family-tree
npm ci
npm run build
npm run preview
```

V anonymním okně otevřete `http://localhost:4173/`. Zadávejte jen smyšlené údaje.

1. **Nový strom** (AC1, AC2): „Nový rodokmen“ → „Zrušit“ → ukázka beze změny. Znovu, vyplňte `Jan Zkušební`, muž, narození `2. 4. 1915`, „Přidat“ → jedna karta s rokem 1915, detail s datem, `Neuložené změny`.
2. **Další osoby** (AC3–AC7): přidejte `Marie` (jen jméno) s narozením `asi 1890` a osobu s narozením `jaro 1920` → tři samostatné karty, údaje odpovídají.
3. **Chyba ve formuláři** (AC6, AC9): „Přidat osobu“ → vyplňte jen povolání → „Přidat“ → vysvětlení. Esc → dotaz; zvolte ponechat → hodnoty zůstaly. Poté zahoďte.
4. **Ochrana práce** (AC14, AC16): bez uložení zkuste „Nový rodokmen“, „Otevřít soubor“ (`examples\004\ok-mala-rodina.json`) a F5 → pokaždé dotaz; odmítnutím o nic nepřijdete.
5. **Vadný soubor** (AC15): při neuložených změnách otevřete `examples\004\chyba-neni-json.json` → jen chybové hlášení.
6. **Uložení** (AC12, AC13): „Uložit soubor“ → `Neuložené změny` zmizí, F5 se neptá. Otevřete stažený soubor → stejné tři osoby.
7. **Ukázka** (AC3, AC4): po F5 přibližte na někoho a přidejte osobu → objeví se vedle panelu, ostatní vztahy beze změny.
8. **HTML jako text** (AC17): do jména i poznámky napište `<b>Zkouška</b>` → vidět doslova.

## Technický návrh (stručně)
- `src/model/` (nové čisté funkce s testy): sestavení osoby z hodnot formuláře (ořezání, povinné jméno, prázdná pole vypustit), převod data, přidání do `FamilyData` s kontrolou limitů (`MAX_PERSONS`, velikost výstupu `serializeFamily` proti stejné konstantě jako při čtení).
- Id přes `crypto.randomUUID()` (bez závislosti), ověřit proti existujícím id.
- `src/ui/`: formulář osoby (nový, později ho využije 006), tlačítka v liště, `App` drží příznak neuložených změn a `beforeunload`, texty v `strings.ts`, styly v CSS.
- Datový model ani formát se nemění; do `data-model.md` doplnit tvary data přijímané formulářem.

**Rizika**
- `TreeView` dostane při přidání nový strom bez nového `key`: pohled se má zachovat, otevřený detail a rámeček musí ukazovat na platnou osobu. Nový rodokmen a otevření souboru naopak `key` mění.
- Přidání přepočítává celý strom. Kolem 100 osob je to do 1 s, u 200 asi 7 s se zamrzlou stránkou; ukazatel „Strom se připravuje…“ se nemusí stihnout vykreslit.
- Formulář nesmí skutečně odesílat (CSP `form-action 'none'`): `preventDefault`.
- Více samostatných osob může strom výrazně rozšířit nebo přeskládat; zatím je rozvrženo jen málo takových případů.

**Velikost a pořadí**
- Story není nutné dělit. Ochranu neuložených změn neoddělovat: od tohoto přískoku lze o práci přijít.
- Story 012 nemusí 005 předcházet (cíl do cca 100 osob je v pořádku). Vyplatí se ji zvážit před 006, kde se strom bude přepočítávat po každé úpravě.

## Bezpečnostní poznámky
- Zadané údaje zůstávají jen v paměti; žádné `localStorage`, URL, log ani odesílání. Na disk se dostanou jen tlačítkem „Uložit soubor“.
- Pole formuláře: `autocomplete="off"` a `spellcheck={false}`, aby si prohlížeč údaje nepamatoval a rozšířená kontrola pravopisu je neposílala mimo počítač.
- Texty jen přes JSX jako text.
- Uložený soubor je nešifrovaný; skutečná data až po story 007.

## Body k rozhodnutí

**Rozhodnuto uživatelem 2026-12-25: u K1–K5 platí doporučená varianta a.**

**K1 – Které údaje má jít zadat při přidání osoby?**
- a) Všechny, které aplikace zobrazuje (jméno, příjmení, pohlaví, narození, úmrtí, povolání, poznámky): osoba jde zadat celá najednou; delší formulář.
- b) Jen jméno, příjmení, pohlaví, narození a úmrtí: kratší; povolání a poznámky až v 006.
- c) Jen jméno a příjmení: nejmenší, ale do 006 nejde doplnit nic.
- Doporučení: **a**; stejný formulář pak poslouží i pro úpravy.

**K2 – Co musí být vyplněné?**
- a) Jméno nebo příjmení: zabrání omylem vytvořené prázdné osobě, kterou zatím nejde smazat.
- b) Nic: lze zavést i zcela neznámou osobu (`Neznámé jméno`); snadno vznikne omylem.
- Doporučení: **a**; neznámé osoby lze povolit v 006, kde půjdou smazat.

**K3 – Jak zapisovat data narození a úmrtí?**
- a) Přijmout české zápisy (`2. 4. 1915`, `5/1921`, `asi 1890`) a převést je; ostatní text ponechat: pohodlné, u nerozpoznaného textu se na kartě nemusí ukázat rok.
- b) Uložit přesně, co uživatel napíše, s nápovědou `1915-04-02`: méně práce, ale po českém zápisu chybí na kartě rok a `about` je anglicky.
- c) Jiné tvary než rozpoznané odmítnout: data budou jednotná, ale nepůjde zapsat např. `jaro 1920`.
- Doporučení: **a**.

**K4 – Jak chránit neuloženou práci?**
- a) Dotaz „Zahodit neuložené změny?“ (standardní okno prohlížeče, ano/ne) a varování při zavření stránky: jednoduché; kdo chce uložit, odpoví ne a stiskne „Uložit soubor“.
- b) Vlastní okno s volbami „Uložit“, „Zahodit“, „Zpět“: pohodlnější, víc práce.
- c) Bez varování: nejméně práce, data lze snadno ztratit.
- Doporučení: **a**.

**K5 – Překlep nebo omylem přidanou osobu půjde opravit až ve story 006. Stačí to?**
- a) Ano: přískok zůstane malý; do té doby pomůže jen nové založení nebo ruční úprava uloženého souboru. Skutečná data se stejně zadávají až po 007.
- b) Přidat možnost odebrat právě přidanou osobu: menší rozšíření, které 006 nahradí mazáním.
- c) Zahrnout úpravu a smazání už do 005: story by se zhruba zdvojnásobila a splynula s 006.
- Doporučení: **a**.

## Implementační poznámky
**Co a proč**
- `src/model/addPerson.ts`: čisté funkce (hodnoty formuláře → osoba, převod data, id, limity). `MAX_BYTES` se přesunula do `model/parse.ts`, aby model nezávisel na `io`.
- `src/ui/PersonForm.tsx` (nový): modální `<dialog>`; Esc obsluhuje sám, tlačítka během přípravy stromu používají `aria-disabled`, aby neztratila fokus.
- `src/ui/shown.ts` (nový): zobrazený strom, jeho zdroj a neuloženost jako čisté přechody, aby šly testovat bez DOM.
- `src/ui/treeState.ts`: `addToTree` a `oneAtATime`; `latestOnly` ze story 004 (i s testem) je odstraněný, protože během otevírání nelze spustit další.
- `TreeView`: po přidání otevře detail a ukáže kartu vedle panelu. V režimu „celý strom“ (uživatel přiblížení neměnil) se strom přepočítá do nezakryté části, takže se měřítko může změnit; ručně nastavené zůstává.
- `FileBar`: „Nový rodokmen“ a „Přidat osobu“; `unload.ts`: varování při zavření stránky.
- Neuložené změny po „Nový rodokmen“ → „Zrušit“ zůstávají, i když uživatel předtím potvrdil zahození (nic se ještě nenahradilo).

**Kontroly (2026-12-25)**
- `npm run lint`: bez chyb a varování.
- `npm run typecheck`: bez chyb.
- `npm test`: 27 souborů, 393 testů, vše prošlo.
- `npm run build`: prošel (známé varování o velikosti bundlu kvůli `elkjs`). Nová závislost žádná.
- Průchod buildem v Edge bez okna (skript mimo repozitář): formulář, Esc, fokus, dvojklik na „Přidat“, dotazy na zahození, vadný soubor, HTML jako text, adresa i úložiště beze změny, v konzoli nic, žádný cizí požadavek. Přidání do ukázky (98 osob) trvalo asi 0,4 s. Varování prohlížeče při F5 ověřeno jen syntetickou událostí.

**Opravy po recenzi (drobnosti 1, 3, 5)**
- Po přidání osoby do ukázky je nad stromem `Ukázková data doplněná o přidané osoby`, i po uložení.
- `unload.ts` nastavuje kromě `preventDefault()` i `returnValue` (starší prohlížeče).
- Úspěšné přidání zavře dřívější hlášení o chybě otevření. Bez automatického testu (testy nemají DOM); ručně: otevřít `examples\004\chyba-neni-json.json`, přidat osobu, hlášení zmizí.
- Kontroly po opravách: lint a typecheck bez chyb, 27 souborů a 394 testů prošlo, build prošel.

**Oprava po vrácení uživatelem (fokus)**
- Tlačítka „Nový rodokmen“, „Otevřít soubor“ a „Přidat osobu“ se během přípravy stromu nevypínají atributem `disabled` (tím ztrácela fokus), ale mají `aria-disabled` a klik i klávesu ignorují; vypadají dál ztlumeně.
- Kontroly: lint a typecheck bez chyb, 28 souborů a 404 testů prošlo, build prošel.
- Ověřeno v Edge bez okna na buildu: fokus zůstává na „Otevřít soubor“ po otevření, vadném souboru, odmítnutí i přijetí zahození; „Nový rodokmen“ a „Přidat osobu“ ho po zrušení formuláře nebo odmítnutí dotazu drží, po přidání jde dál na detail osoby. Během zdrženého čtení souboru žádné z tlačítek nic nespustilo. Skutečné okno pro výběr souboru nahradil skript.
- Ručně: Tab na „Otevřít soubor“, Enter, vybrat `examples\004\ok-mala-rodina.json` (pak `chyba-neni-json.json`) → rámeček fokusu zůstane na tlačítku.

**Jak ručně vyzkoušet:** scénáře „Pro uživatele“ výše (`npm run build`, `npm run preview`, `http://localhost:4173/`).

## Recenze
### Kolo 1 (developer-b, 2026-12-25): SCHVÁLENO

Ověřeno: `npm run lint`, `typecheck`, `test` (27 souborů, 393 testů) a `build` (do dočasné složky) prošly, závislost nepřibyla. Nic neodesílá ani neloguje, texty jdou jen přes JSX, formulář neodesílá (`preventDefault`), dokumentace odpovídá kódu.

**Posouzené body**
- `latestOnly` → `oneAtATime`: není to regrese požadavku ze 004 (starší výsledek nepřepíše novější), protože druhé otevření nelze spustit (tlačítko vypnuté a druhá úloha se zahodí). Nově nejde otevřít soubor, dokud se při startu připravuje ukázka; to odpovídá pravidlům 005.
- AC4 v režimu „celý strom“: v pořádku. Uživatel přiblížení nenastavil, strom se vejde do části vedle panelu; ručně nastavené měřítko zůstává.
- `beforeunload`: zapíná se jen při neuložených změnách nebo vyplněném formuláři a správně se odpojuje (viz drobnost 3).
- Hlavička po přidání do ukázky: text k opravě, ne porušení AC (drobnost 1).
- Limit 5 MB: měří se v bajtech stejný výstup, jaký se ukládá, se stejnou konstantou i ostrostí nerovnosti jako při čtení; v pořádku.

**Blokující:** žádné.

**Drobnosti**
1. `src/ui/shown.ts:48`, `src/ui/strings.ts:3` – po přidání vlastní osoby do ukázky hlavička dál tvrdí „všechny osoby, místa a data jsou smyšlené“, což aplikace už neví. Doporučuji opravit ještě před uživatelským testem: při `origin === 'sample'` a vyplněném `added` ukázat např. „Ukázková data doplněná o přidané osoby“ (`added` přežije i uložení) a přidat test.
2. `src/ui/TreeView.tsx:88-98` – rozhodnutí po přidání (celý strom / posun k nové kartě), tedy jádro AC4, nemá automatický test a kryje ho jen ruční scénář; podle konvencí vytáhnout do čisté funkce. Stejně tak pořadí „nejdřív kontrola souboru, potom dotaz“ (`src/ui/App.tsx:51-59`, AC15) ověřuje jen ruční scénář.
3. `src/ui/unload.ts:3` – pro starší prohlížeče (např. Chrome/Edge před verzí 119) samotné `preventDefault()` varování nevyvolá; doplnit do obsluhy i `returnValue`.
4. `src/ui/FileBar.tsx:22` – „Otevřít soubor“ se během zpracování vypne, takže uživatel klávesnice může po otevření (i po chybě nebo odmítnutí dotazu) přijít o fokus. Ověřit v prohlížeči; případně použít `aria-disabled` jako ve formuláři.
5. `src/ui/App.tsx:61` – `add` neruší dřívější hlášení o chybě otevření, to pak zůstane ležet přes spodní část nového stromu. Návrh: po úspěšném přidání `setError(null)`.
6. `src/io/readFile.ts:5` – zpětný export `MAX_BYTES` slouží už jen testům; mohou ho brát z `model/parse`.

**Mimo rozsah 005 (ke zvážení do backlogu):** soubor zapsaný úsporně těsně pod 5 MB se otevře, ale po uložení (s odsazením) může limit překročit a znovu nepůjde otevřít. Chování je už ze 004; přidání osoby je v tom případě správně odmítnuto.

### Kolo 2 (developer-b, 2026-12-25): SCHVÁLENO

Zkontrolován jen commit `d4c4508` (drobnosti 1, 3 a 5): všechny tři jsou vyřešené, nic navíc se nezměnilo. `npm run lint`, `typecheck`, `test` (27 souborů, 394 testů) a `build` (do dočasné složky) prošly. Bezpečnost a architektura beze změny. Drobnost 5 nemá automatický test, stačí ruční postup z implementačních poznámek.

**Blokující:** žádné. **Nové drobnosti:** žádné. Drobnosti 2, 4 a 6 z kola 1 zůstávají, schválení nebrání.

### Kolo 3 (developer-b, 2026-12-25): SCHVÁLENO

Zkontrolován jen `git diff c0c9bd7~1..HEAD` (oprava fokusu). `npm run lint`, `typecheck`, `test` (28 souborů, 404 testů) a `build` (do dočasné složky) prošly. Během přípravy stromu nejde z lišty spustit „Nový rodokmen“, „Otevřít soubor“ ani „Přidat osobu“ (myší ani klávesou); skryté pole souboru má `display: none`, takže ho nelze zaměřit ani na ně nic přetáhnout, a případnou druhou úlohu zahodí `oneAtATime`. „Uložit soubor“ zůstává dostupné jako dřív. Stav tlačítek čtečka dál dostane přes `aria-disabled`, fokus se neztrácí, AC8 neutrpělo. Bezpečnost beze změny. Fokus v prohlížeči jsem znovu nezkoušel.

**Blokující:** žádné. **Nové drobnosti:** žádné. Drobnost 4 z kola 1 je vyřešená.

## Výsledek testování
**Verdikt: PROŠLO** (tester, 2026-12-25). Žádná blokující závada, dvě drobnosti a jedna mez níže.

**Jak se testovalo:** `npm run lint` a `typecheck` bez chyb, `npm test` 27 souborů / 394 testů (s doplněným `src/ui/addPersonAcceptance.test.tsx` 28 souborů / 403 testů), `npm run build` prošel (známé varování o velikosti bundlu). Průchod čerstvým buildem na `http://localhost:4173/` (soubory servírované `vite preview` porovnány bajt po bajtu s `dist`) v Edge bez okna s čistým profilem, ovládaném skripty mimo repozitář: skutečné kliky, klávesy a dialogy prohlížeče.

| AC | Verdikt | Důkaz |
|---|---|---|
| AC1 | SPLNĚNO | Přiblížená ukázka s otevřeným detailem → „Nový rodokmen“ (9 prázdných polí) → „Zrušit“: `transform`, detail, 98 karet i hlavička beze změny, bez dotazu. |
| AC2 | SPLNĚNO | Po „Přidat“ jediná karta „Jan Zkušební * 1915“, hlavička `Nový rodokmen` + `Neuložené změny`, detail: muž, 2. 4. 1915. |
| AC3 | SPLNĚNO | Ukázka 98 → 99 → 103 karet, 98 čar beze změny, 0 překryvů. Otevřený soubor 8 → 9 karet; osoby i partnerství v uloženém souboru shodné s původními. Nový strom s 20 osobami: 0 překryvů. |
| AC4 | SPLNĚNO | Ručně nastavené měřítko stejné před i po; karta celá vlevo od panelu (1280×800, 800×600, 500×700; i po odsunutí stromu) a v režimu „celý strom“. Mez viz níže. |
| AC5 | SPLNĚNO | Všechna pole v detailu i v souboru; osoba jen s příjmením má v detailu jen jméno a v souboru jen `id` a `lastName`. |
| AC6 | SPLNĚNO | Jen povolání i jen mezery: nic nepřibylo, „Osobu nelze přidat: vyplňte jméno nebo příjmení.“; osoby jen se jménem a jen s příjmením přidány. |
| AC7 | SPLNĚNO | `2.4.1915` → `1915-04-02`, `5/1921` → `1921-05`, `1921`, `asi 1890` → `about 1890`, `1915-04-02`; karty ukazují rok. `jaro 1920`, `13/1921`, `32. 1. 1920` uloženy a v detailu doslova (karta rok nemá). |
| AC8 | SPLNĚNO | Jen klávesnicí: otevření, pořadí Tab přes všechna pole a obě tlačítka, výběr pohlaví šipkami, Enter přidá, v poznámkách odřádkuje; fokus v prvním poli, po zavření na tlačítku, které formulář otevřelo. Strom přístupnosti: modální dialog, chyba jako `alert` (`assertive`), pole `invalid` s popisem; opakovaná chyba je nový prvek. Hlas čtečky neposlechnut. |
| AC9 | SPLNĚNO | Esc (i třikrát) a „Zrušit“ → „Zahodit rozepsanou osobu?“, po odmítnutí všechny hodnoty zůstaly; klik mimo okno nic. Prázdný formulář se zavře bez dotazu. |
| AC10 | SPLNĚNO | Dvojklik na „Přidat“ i dvojí Enter v ukázce a dvojklik ve stromu s 200 osobami: vždy právě jedna osoba. |
| AC11 | SPLNĚNO | 999 + 1 projde, uložených 1000 osob se otevře; 1000 + 1 odmítnuto s hlášením. Vložená poznámka přes 5 MB i soubor 5 242 606 B + 600 znaků odmítnuty, hodnoty zůstaly, strom beze změny; malá osoba prošla (uloženo 5 242 719 B ≤ 5 242 880, soubor se otevřel). Vynucená chyba rozvržení: hlášení, data i formulář zůstaly, opakování prošlo. |
| AC12 | SPLNĚNO | Uložit → otevřít → uložit: totožný obsah, `version` 1, stejné osoby i údaje. |
| AC13 | SPLNĚNO | `Neuložené změny` po přidání, zmizí po „Uložit soubor“ i po otevření jiného souboru. |
| AC14 | SPLNĚNO | „Nový rodokmen“ i „Otevřít soubor“ → „Zahodit neuložené změny?“; odmítnutí ponechá strom i příznak, souhlas pokračuje. Bez změn žádný dotaz. |
| AC15 | SPLNĚNO | `chyba-neni-json.json` při neuložených změnách: jen hlášení, žádný dotaz, strom beze změny. |
| AC16 | SPLNĚNO | Skutečný dialog prohlížeče `beforeunload` při obnovení i zavření stránky s neuloženými změnami i s vyplněným formulářem; po uložení, u nezměněného stromu a s prázdným formulářem žádný. Obnovení spuštěno příkazem prohlížeče, fyzickou klávesu F5 musí zkusit uživatel (scénář 4). |
| AC17 | SPLNĚNO | `<img src=x onerror=alert(1)>` a `<b>…</b>` na kartě, v detailu i po uložení a otevření jen jako text; žádný vložený prvek ani dialog. |
| AC18 | SPLNĚNO | Požadavky jen na `localhost:4173` (stránka, JS, CSS, ikona), žádné porušení CSP ani chyba v konzoli, adresa beze změny, `localStorage`, `sessionStorage`, cookie i IndexedDB prázdné; textová pole `autocomplete="off"`, `spellcheck="false"`. |
| AC19 | SPLNĚNO | Příkazy výše; `package.json` a lockfile beze změny oproti `main`. |
| AC20 | SPLNĚNO | `architecture.md`, `data-model.md`, `decisions.md` odpovídají kódu. V `backlog.md` je 005 „rozpracováno“; nový stav doplní projektový manažer. |

**Ověřeno navíc**
- Po přidání do ukázky je nad stromem `Ukázková data doplněná o přidané osoby`, i po uložení; po obnovení stránky opět původní ukázka.
- Úspěšné přidání zavře hlášení o chybě otevření.
- Během startu a otevírání jsou „Nový rodokmen“, „Otevřít soubor“ a „Přidat osobu“ vypnuté; klik během přípravy 200 osob formulář neotevřel.
- Překreslení po přidání do ukázky 0,25–0,4 s; otevření i přidání u 200 příbuzných osob asi 6,4 s (story 012).

**Drobnosti (nebrání předání)**
1. Po „Otevřít soubor“ klávesnicí klávesnicový fokus zmizí (skončí na stránce, `BODY`): po úspěšném otevření, po vadném souboru i po odmítnutí dotazu. Kroky: Tab na „Otevřít soubor“, Enter, vybrat soubor. Příčina: tlačítko se během zpracování vypne (`src/ui/FileBar.tsx`); v `main` se nevypínalo, jde tedy o zhoršení (drobnost 4 z recenze). Další Tab pokračuje na „Uložit soubor“.
2. Edge v panelu „Problémy“ vývojářských nástrojů upozorňuje, že pole formuláře nemají `id` ani `name`. Není to chyba v konzoli.

**Mez:** v úzkém okně (500 px) při největším přiblížení (2×) je karta širší než místo vedle panelu a celá vidět být nemůže (měřítko se podle AC4 nemění). Mobilní zobrazení řeší story 010.

**Neověřeno:** hlas čtečky obrazovky, fyzická klávesa F5, jiné prohlížeče než Edge.

### Retest po opravě fokusu (tester, 2026-12-25): PROŠLO
`npm run lint` a `typecheck` bez chyb, `npm test` 28 souborů / 404 testů, `npm run build` prošel; servírované soubory na `http://localhost:4173/` shodné s čerstvým `dist`. Edge bez okna, skutečné kliky a klávesy; okno pro výběr souboru nahradil skript.

| Ověřeno | Verdikt | Důkaz |
|---|---|---|
| Fokus po „Otevřít soubor“ (drobnost 1) | SPLNĚNO | Zůstává na tlačítku: úspěch a vadný soubor (Enter i mezerník, po klávesnici s viditelným rámečkem), odmítnutí i přijetí zahození, otevření myší. |
| AC8 | SPLNĚNO | U obou tlačítek fokus v prvním poli; po Esc, „Zrušit“ (klávesnicí i myší) i zahození vyplněného formuláře zpět na tlačítku. Po přidání klávesnicí na nadpisu detailu. |
| AC10 | SPLNĚNO | Dvojklik na „Přidat“ i dvojí Enter: přibyla právě jedna osoba. |
| Žádná další akce během přípravy stromu | SPLNĚNO | Při zdrženém čtení souboru klik, dvojklik, Enter ani mezerník na „Nový rodokmen“, „Otevřít soubor“ a „Přidat osobu“ nic nespustily (žádný formulář, výběr souboru ani dotaz); tlačítka ztlumená, ve stromu přístupnosti `disabled`, po dokončení opět fungují. |
| AC14, AC15 (regrese) | SPLNĚNO | Dotaz jen s neuloženými změnami, odmítnutí nic nezmění, souhlas pokračuje; vadný soubor jen ohlásí chybu bez dotazu. |

Během průchodu žádná chyba v konzoli (jen známé upozornění z drobnosti 2), žádný požadavek mimo `localhost:4173`, úložiště prázdné. Nové závady: žádné.

## Návod pro uživatelský test
Spusťte podle „Testovací scénáře – Pro uživatele“ a projděte body 1–8. Pokud `npm run preview` ohlásí obsazený port, už jeden server běží: po `npm run build` stačí otevřít `http://localhost:4173/` a obnovit stránku.

Na co se při tom podívat:
- bod 4: F5 stiskněte na klávesnici; musí se objevit dotaz prohlížeče na opuštění stránky. Totéž zkuste zavřením karty s rozepsaným formulářem.
- bod 4: u „Otevřít soubor“ přijde dotaz až po výběru souboru.
- bod 6: stažený soubor se může jmenovat `rodokmen (1).json`, pokud už ve složce stejný je.
- bod 7: po přidání je nad stromem `Ukázková data doplněná o přidané osoby`.
- volitelně se čtečkou (Windows: Ctrl+Win+Enter spustí Předčítání): odešlete prázdný formulář, chyba se má přečíst.
- klávesnicí (opravená drobnost 1): Tab na „Otevřít soubor“, Enter, vyberte soubor (i vadný) → zvýraznění má zůstat na tlačítku.

## Rozhodnutí uživatele
2026-12-25: vráceno – opravit ztrátu fokusu klávesnice po „Otevřít soubor“.
2026-12-25: po opravě schváleno, sloučit do `main`.
