# Story 004 – Otevření a uložení rodokmenu jako JSON souboru

**Stav:** rozpracováno
**Větev:** `story/004-open-save-json`
**Implementátor / recenzent:** developer-b / developer-a

## Příběh
Jako uživatel chci otevřít rodokmen ze souboru ve svém počítači a zase ho uložit, abych mohl pracovat s jinými daty než ukázkovými a měl je u sebe.

## Rozsah
V přískoku:
- tlačítka „Otevřít soubor“ a „Uložit soubor“,
- kontrola platnosti otevíraného souboru se srozumitelnou chybou,
- uložení zobrazeného rodokmenu (i ukázkového) do nešifrovaného JSON souboru,
- smyšlené zkušební soubory v `examples/004/`.

**Není v přískoku:** založení a úpravy rodokmenu (005, 006), šifrování a heslo (007), přetažení souboru do okna, přepsání původního souboru na místě, pamatování posledního souboru, varování před neuloženými změnami (není co měnit), import jiných formátů (GEDCOM, CSV), oprava vadných souborů, seznam všech chyb najednou, podpora složitých partnerských vztahů (mimo MVP, story 011 odložena).

## Pravidla chování
- Po spuštění i po obnovení stránky se zobrazí ukázkový strom jako dosud.
- Soubor se nejdřív celý zkontroluje a rozvrhne. Teprve když obojí projde, nahradí zobrazený strom. Jinak zůstane vše, jak bylo (strom, poloha, měřítko, otevřený detail), a objeví se hlášení.
- Po úspěšném otevření: celý nový strom, detail zavřený, místo upozornění na ukázková data text `Otevřený soubor: <název>`.
- Hlášení má tvar `Soubor se nepodařilo otevřít. <důvod>`, je česky, zůstává do dalšího pokusu o otevření nebo do zavření tlačítkem. Uvádí první nalezenou chybu a tam, kde to jde, koho se týká (jméno, jinak id).
- Uložený soubor se stáhne prohlížečem. Má název otevřeného souboru, u ukázkových dat `rodokmen.json`. Existuje-li už takový, prohlížeč ho obvykle nepřepíše a přidá číslo, např. `rodokmen (1).json`.
- U tlačítek je trvale vidět text, že uložený soubor není šifrovaný a skutečná rodinná data do něj zatím nepatří.

## Platný soubor
Formát podle `docs/ai/data-model.md`, `version: 1`, kódování UTF-8 (s BOM i bez).

| Pravidlo | Důvod v hlášení (smysl, přesné znění určí implementace) |
|---|---|
| nejvýše 5 MB a 1000 osob | soubor je příliš velký |
| UTF-8, čitelný JSON | soubor není v UTF-8 / není platný JSON |
| `version` je `1` | chybí verze / verzi aplikace neumí |
| `persons` a `unions` jsou seznamy, položky a pole mají správný typ; `id` osoby i partnerství je neprázdný text; `partners` má 1 nebo 2 id | soubor nemá správnou strukturu (a kde) |
| žádné neznámé položky (B1) | neznámá položka (název) |
| aspoň jedna osoba | soubor neobsahuje žádnou osobu |
| id osob jsou jedinečná, id partnerství také | opakované id |
| partneři a děti odkazují na existující osoby | odkaz na neexistující osobu |
| táž osoba není v partnerství dvakrát (partner ani dítě, ani obojí) | chybné partnerství |
| osoba je nejvýše jednou biologickým a nejvýše jednou adoptovaným dítětem | více rodičovských párů téhož druhu |
| `type` dítěte je `biological` nebo `adopted` | nepodporovaný typ dítěte (`step` upřesní 006) |
| nikdo není svým vlastním předkem | osoba je svým vlastním předkem |
| nikdo nemá tři a více partnerů | aplikace to neumí zobrazit |
| partneři netvoří kruh | aplikace to neumí zobrazit |
| stejná dvojice není uvedena dvakrát | aplikace to neumí zobrazit |
| partneři nejsou v nesrovnatelných generacích (jeden potomkem druhého, i přes další partnerství) | aplikace to neumí zobrazit |

Povinné je u osoby jen `id`. Textová pole smějí chybět nebo být prázdná; prázdné `sex` znamená neuvedené. `null` se nepřijímá. Datum je libovolný text.

## Akceptační kritéria

**Uložení**
- AC1: „Uložit soubor“ u ukázkového stromu stáhne `rodokmen.json`: čitelný odsazený JSON v UTF-8 s `version: 1` a všemi ukázkovými osobami a partnerstvími.
- AC2: Po otevření uloženého souboru je strom i detail osob stejný jako před uložením (včetně diakritiky, řádkování poznámek a textů se špičatými závorkami).
- AC3: Otevření platného souboru a jeho uložení beze změn zachová všechny neprázdné údaje a jejich pořadí; soubor má stejný název.

**Otevření**
- AC4: „Otevřít soubor“ nabídne výběr souboru; po výběru `ok-mala-rodina.json` se zobrazí jeho celý strom, text `Otevřený soubor: ok-mala-rodina.json` a detail je zavřený. Žádná osoba z předchozího stromu nezůstane.
- AC5: Zrušení výběru souboru nic nezmění a nic nehlásí.
- AC6: Po otevření fungují posun, přiblížení, „Zobrazit celý strom“ a detail osoby jako ve story 002 a 003.
- AC7: Tentýž soubor lze po úpravě na disku otevřít znovu a změna se projeví (totéž po neúspěšném pokusu).
- AC8: Po obnovení stránky se zobrazí ukázkový strom.

**Kontrola platnosti**
- AC9: Každý soubor `chyba-*.json` z `examples/004/` je odmítnut hlášením, jehož důvod odpovídá názvu souboru.
- AC10: Soubory se třemi partnery, kruhem, dvojicí dvakrát a partnerem jako potomkem druhého hlásí, že aplikace takový vztah neumí zobrazit, a jmenují dotčenou osobu.
- AC11: Soubor v jiném kódování než UTF-8, soubor větší než 5 MB a soubor, který není JSON (např. obrázek), jsou odmítnuty s příslušným důvodem.
- AC12: Po odmítnutí zůstane strom, poloha, měřítko, detail i text o zdroji dat beze změny a „Uložit soubor“ uloží dál předchozí data.
- AC13: Hlášení je zavíratelné, oznámí ho i čtečka obrazovky (`role="alert"`) a neobsahuje anglický technický text ani `undefined`.

**Bezpečnost a kvalita**
- AC14: Texty ze souboru (údaje, název souboru, hodnoty v hlášení) se zobrazují jen doslova, nikdy jako HTML.
- AC15: Na adrese z `preview` není při otevírání a ukládání v konzoli chyba ani porušení CSP, neodejde požadavek mimo `localhost:4173`, `localStorage` a `sessionStorage` zůstanou prázdné a CSP je beze změny.
- AC16: Obě tlačítka jsou ovladatelná klávesnicí a u nich je upozornění, že soubor není šifrovaný.
- AC17: `npm run lint`, `typecheck`, `test` a `build` projdou; nepřibyla závislost.
- AC18: `architecture.md`, `data-model.md`, `decisions.md` a `backlog.md` odpovídají stavu.

## Testovací soubory
- **Platný velký:** vznikne tlačítkem „Uložit soubor“ u ukázkového stromu.
- **Připravené soubory** (vytvoří vývojář v `c:\Users\lukas\github-local\family-tree\examples\004\`, jen smyšlené osoby, krátké a čitelné):

| Soubor | Obsah |
|---|---|
| `ok-mala-rodina.json` | asi 8 osob: pár s dětmi, adopce, jeden rodič, osoba jen s `id`, osoba bez vazeb, jméno `<b>Zkouška</b>` |
| `chyba-neni-json.json` | chybějící závorka |
| `chyba-verze.json` | `version: 2` |
| `chyba-neexistujici-osoba.json` | dítě s neznámým id |
| `chyba-opakovane-id.json` | dvě osoby se stejným id |
| `chyba-neznama-polozka.json` | překlep `lastname` |
| `chyba-vlastni-predek.json` | dítě je rodičem svého rodiče |
| `chyba-tri-partneri.json` | tři partneři jedné osoby |
| `chyba-kruh-partneru.json` | tři osoby do kruhu |
| `chyba-dvojice-dvakrat.json` | stejná dvojice ve dvou partnerstvích |
| `chyba-partner-potomek.json` | vztah s matkou i s její dcerou |

- **Vlastní vadné:** otevřít kopii platného souboru v Poznámkovém bloku a něco pokazit (smazat čárku, změnit id).

## Testovací scénáře
V PowerShellu (pokud odmítne `npm`, pište `npm.cmd`):

```powershell
cd c:\Users\lukas\github-local\family-tree
npm ci
npm run build
npm run preview
```

V anonymním okně otevřete `http://localhost:4173/`, stiskněte F12 a obnovte stránku.

1. **Uložení ukázky** (AC1, AC16) – stiskněte „Uložit soubor“ → stáhne se `rodokmen.json`; v Poznámkovém bloku je čitelný, s diakritikou.
2. **Zpětné otevření** (AC2, AC3) – otevřete stažený soubor → stejný strom; zkontrolujte Karla (poznámky na dvou řádcích) a Otu. Uložte znovu a porovnejte: `fc.exe <první> <druhý>` nenajde rozdíl.
3. **Jiný strom** (AC4, AC6) – otevřete detail Karla, pak „Otevřít soubor“ → `ok-mala-rodina.json` → malý strom, detail zavřený, název souboru nahoře. Vyzkoušejte posun, kolečko a detail.
4. **Zrušený výběr** (AC5) – „Otevřít soubor“ a Storno → beze změny.
5. **Vadné soubory** (AC9, AC10, AC12, AC13) – při otevřené malé rodině s posunutým stromem zkoušejte postupně všechny `chyba-*.json` → pokaždé české hlášení s důvodem, strom se nezmění. Nakonec „Uložit soubor“ → uloží se malá rodina.
6. **Nesmyslný vstup** (AC11) – vyberte obrázek (v dialogu zvolte „Všechny soubory“). Platný soubor uložte v Poznámkovém bloku v kódování ANSI a otevřete. Velký soubor vyrobíte příkazem `Set-Content "$HOME\Downloads\velky.json" ('x' * 6MB)`.
7. **Oprava a nový pokus** (AC7) – v kopii platného souboru smažte čárku → odmítnut; opravte a otevřete znovu → otevře se. Změňte jméno a otevřete potřetí → nové jméno.
8. **Okrajové platné** – uložte v Poznámkovém bloku soubor jako „UTF-8 s BOM“ → otevře se. Soubor s jedinou osobou (`{"version":1,"persons":[{"id":"a"}],"unions":[]}`) → jedna karta `Neznámé jméno`.
9. **HTML jako text** (AC14) – v `ok-mala-rodina.json` je jméno se závorkami vidět doslova.
10. **Klávesnice a obnovení** (AC8, AC16) – Tabem na obě tlačítka, Enter; po F5 je zpět ukázka.
11. **Konzole a síť** (AC15) – po scénářích 1–10 bez chyb, jen `localhost:4173`, úložiště prázdné.

Testy a čtením souborů ověří tester: všechna pravidla tabulky „Platný soubor“ včetně limitu 1000 osob, AC17, AC18.

## Technický návrh (stručně)
- `src/model/parse.ts` (nové): z neznámé hodnoty vrátí `FamilyData`, nebo kód chyby s dotčeným místem (čisté funkce s testy). Ručně psaná kontrola bez nové závislosti (místo plánovaného Zodu; zapsat do `decisions.md`).
- Kontrola vztahů: dnešní odmítnutí v `layout.ts` hlásí jen obecné anglické chyby a „partner jako potomek“ hlásí jako „vlastní předek“. Důvody je potřeba rozlišit v modelu; selhání rozvržení zůstane jako obecná pojistka (`Strom se nepodařilo zobrazit.` v hlášení, předchozí strom zůstává).
- `src/io/` (nové): čtení (`File` → kontrola velikosti → `TextDecoder` s `fatal: true` → `JSON.parse`) a uložení (`Blob`, odkaz s `download`, potom `URL.revokeObjectURL`). Pole se zapisují v pevném pořadí, aby opakované uložení dalo totožný soubor.
- `src/ui/`: `App` drží data, strom a název souboru ve stavu; nová tlačítka, hlášení, texty v `strings.ts`. Výběr souboru přes skrytý `input type="file"` (skrytí v CSS, po každé volbě vynulovat hodnotu).
- `data-model.md`: struktura se nemění, `version` zůstává 1; doplnit pravidla platnosti.

**Rizika**
- `TreeView` drží vybranou osobu, pohled a odsazení panelu; při výměně dat se musí vytvořit znovu (jinak pád na neexistujícím id).
- Kontrola v modelu a omezení v rozvržení se mohou rozejít; testy mají ověřit, že co kontrola přijme, rozvrhne se.
- Data ze souboru mohou mít tvar, který ukázka nemá (nesouvislé rodiny, samostatné osoby); ověřit rozvržení.
- Rozvržení běží v hlavním vlákně; u velkých souborů (stovky osob) může stránka na chvíli zamrznout, ověřeno je jen 98 osob.
- Při rychlém dvojím otevření nesmí starší výsledek přepsat novější.

## Bezpečnostní poznámky
- Soubor se čte i ukládá jen v prohlížeči, nic se neodesílá; CSP se nemění a ověřuje se na buildu.
- Obsah souboru se nikam nezapisuje mimo paměť (žádný log, úložiště ani URL); chyby z `JSON.parse` se nezobrazují ani nelogují, mohou citovat data.
- Uložený soubor je nešifrovaný; skutečná data až po story 007.
- Soubory v `examples/004/` obsahují jen smyšlené údaje.

## Body k rozhodnutí

**B1 – Co se souborem, který obsahuje údaj, jejž aplikace nezná (např. ručně dopsaná „přezdívka“ nebo překlep `lastname`)?**
- a) Odmítnout a říct, která položka to je: nic se nemůže potichu ztratit, ale soubor je nutné ručně opravit.
- b) Otevřít a neznámé ignorovat: vždy se otevře, ale při uložení se údaj bez upozornění ztratí.
- c) Otevřít, neznámé si pamatovat a zase uložit: nic se neztratí, ale údaj není nikde vidět (překlep v příjmení vypadá jako chybějící příjmení) a je to víc práce, i později při úpravách.
- Doporučení: **a**.
- Rozhodnutí uživatele (2026-12-25): **a** – soubor s neznámým údajem se odmítne.

## Implementační poznámky

**Co a kde**
- `src/model/parse.ts` – kontrola struktury, neznámých položek, id a odkazů; vrací data, nebo kód chyby s místem.
- `src/model/rules.ts` – pravidla vztahů (vrací id dotčené osoby) a `partnerChains`, které teď používá i `layout.ts`.
- `src/model/fields.ts`, `serialize.ts` – pevné pořadí polí; chybějící pole typu se nepřeloží.
- `src/io/readFile.ts`, `saveFile.ts` – čtení (velikost, UTF-8, JSON) a stažení.
- `src/ui/` – `FileBar`, `LoadError`, `errorMessage.ts`, `openFamily` a `latestOnly` v `treeState.ts`; `App` drží zobrazená data.
- `examples/004/` – smyšlené soubory; `src/io/examples.test.ts` hlídá, že každý dá očekávaný výsledek.

**Proč**
- Kontrola je ručně psaná (bez Zodu): žádná nová závislost a hlášení mohou jmenovat osobu.
- Hlášení je nad stránkou mimo tok, jinak by zmenšilo plochu a strom by se pohnul (AC12).
- Obrázek i soubor v jiném kódování hlásí „Soubor není v kódování UTF-8, nebo to není textový soubor.“
- Pravidlo „nesrovnatelné generace“ zahrnuje i dva páry, které jsou navzájem nad sebou, aniž je někdo potomkem svého partnera.

**Známé omezení (k posouzení):** rozvržení velkých stromů je pomalé a během výpočtu stránka nereaguje. Změřeno v Node na umělém stromu (rodič a tři děti): 100 osob 0,6 s, 200 osob 11 s, 400 osob 50 s; 1000 osob nedoběhlo v časovém limitu několika minut. Limit 1000 osob z tabulky tedy soubor přijme, ale zobrazení není prakticky použitelné. Ukázka (98 osob) a cíl aplikace (do cca 100 osob) v pořádku. Rozvržení se v tomto přískoku neměnilo.

**Jak ručně vyzkoušet:** podle „Testovacích scénářů“ výše (`npm run build`, `npm run preview`, `http://localhost:4173/`, soubory z `examples/004/`).

## Recenze

### Kolo 1 (developer-a, 2026-12-25): SCHVÁLENO

**Ověřeno**
- `npm run lint`, `typecheck` a `test` (342 testů ve 24 souborech) prošly. Build do samostatné složky prošel a CSP v něm odpovídá `architecture.md`. Závislosti, `config/` ani `index.html` se nezměnily.
- `rules.ts` a `layout.ts` sdílejí řetězy partnerů i směr hran mezi bloky. Náhodné rodiny se 4–17 osobami (600 přijatých, 9 odmítnutých) neukázaly rozdíl; v přijatých byly všechny osoby rozvrženy. Platnou rodinu, kterou by kontrola odmítla a rozvržení zvládlo, jsem nenašel.
- Pravidla z tabulky „Platný soubor“ jsou v `parse.ts`, `rules.ts` a `readFile.ts` pokryta.
- Souběh: ukázka nepřepíše už otevřený soubor (`App.tsx:29`) a z více otevření platí poslední.
- Bezpečnost: texty ze souboru jdou do stránky jen jako text, dlouhé hodnoty se v hlášení zkracují, v `src` není logování, úložiště ani síťové volání.

**Blokující výhrady:** žádné.

**Drobnosti** (podle závažnosti; neblokují test)
1. `src/io/saveFile.ts:8` – aplikace umí uložit soubor, který sama neotevře: ukládá se s odsazením a limit 5 MB se při uložení nekontroluje. Ověřeno: 1000 osob s dlouhými poznámkami se v kompaktním zápisu vejde do limitu, po uložení ne. Dnes to vyžaduje ručně připravený soubor blízko limitu, po zavedení úprav (005, 006) to půjde i z aplikace. Návrh: nejpozději v 006 hlídat velikost stejnou konstantou.
2. `src/io/readFile.ts:33` – zapíše-li někdo do jednoho objektu stejnou položku dvakrát (např. dvě `notes`), `JSON.parse` potichu nechá poslední a uložením se první ztratí. Tabulka to neřeší, ale jde proti smyslu rozhodnutí B1. Návrh: rozhodnout, zda to zapsat jako známé omezení do `data-model.md`.
3. `src/model/parse.ts:182`, `src/ui/App.tsx:39` – neočekávaná výjimka mimo rozvržení by skončila nezachyceně a uživatel by neviděl žádné hlášení. Konkrétní vstup jsem nenašel. Návrh: obecná pojistka v `openFamily`.
4. `src/model/layout.ts:93`, `:186` – `unionX` prochází všechna partnerství pro každé partnerství a jejich počet není omezen. 8000 partnerství bez dětí trvá 1,5 s, desítky tisíc by stránku zablokovaly. Jen umělý vstup.
5. `src/ui/strings.ts:36` – u dvou párů, které jsou navzájem nad sebou, hlášení tvrdí, že jeden partner je potomkem druhého, což neplatí. Návrh: „partneři by museli stát v různých generacích“ nebo podobně.
6. `src/io/examples.test.ts:3` – test v `io` importuje z `ui`, přitom `model` a `io` mají být na UI nezávislé. Návrh: použít `readFamilyFile` a `layoutTree`, nebo test přesunout do `ui`.
7. `src/ui/App.tsx:29`, `:39-43` – pravidla „ukázka nepřepíše soubor“ a „po chybě zůstane vše“ nemají unit test. Návrh: vytáhnout přechod stavu do čisté funkce, jak žádá `conventions.md`.
8. `docs/ai/architecture.md:49` – „kontrolu projde právě to, co jde rozvrhnout“ neplatí pro opakování v partnerství a dvojí rodiče, ty rozvržení nehlídá a test je vynechává. `docs/ai/data-model.md:29` – chybí prázdný řádek před nadpisem. V implementačních poznámkách chybí výsledky kontrol.

**Výkon (k rozhodnutí uživatele, ne výhrada)**
Umělý strom v Node: 100 osob 0,5 s, 150 osob 0,9 s, 200 osob 7 s. S `elk.layered.thoroughness` 7 místo 30 trvalo 200 osob 2,4 s (vzhled stromu jsem neporovnával); `BRANDES_KOEPF` nepomohl. Možnosti: a) snížit limit osob na zhruba 150–200; b) snížit `thoroughness` u velkých stromů; c) počítat rozvržení ve Web Workeru s ukazatelem průběhu (stránka nezamrzne, CSP to u vlastního skriptu dovoluje). Doporučení: teď a), c) jako samostatná story, pokud budou potřeba větší stromy.

## Výsledek testování
| AC | Verdikt | Důkaz |
|---|---|---|

## Návod pro uživatelský test
(doplní se před předáním)

## Rozhodnutí uživatele
(schváleno / vráceno + připomínky, datum)
