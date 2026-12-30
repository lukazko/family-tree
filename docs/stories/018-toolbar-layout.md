# Story 018 – Redesign, část 2: přeskupení ovládání

**Stav:** hotovo
**Větev:** `story/018-toolbar-layout`
**Implementátor / recenzent:** developer-a / developer-b
**Návrh vzhledu:** [`docs/design/018-mockup.html`](../design/018-mockup.html) (otevřít dvojklikem v prohlížeči)

## Příběh
Jako uživatel chci mít ovládání v jedné horní liště, akce se souborem v nabídce „Soubor“ a přiblížení v rohu plochy, abych měl víc místa pro strom a rychleji našel, co potřebuji.

## Rozsah
Dnes jsou nad stromem tři řádky: hlavička, lišta souboru (4–5 tlačítek) a lišta stromu („Přidat osobu“, hledání, tři tlačítka měřítka, legenda), která se v okně 1280 × 720 láme na další řádek.

V přískoku (ve znění doporučených variant H1–H4, všechny A):
- hlavička: název, odkud data jsou, „Neuložené změny“ a vpravo legenda čar,
- jedna lišta: „Soubor ▾“, „Uložit soubor“, „Přidat osobu“, „Hledat osobu“,
- nabídka „Soubor“: „Nový rodokmen“, „Otevřít soubor“, „Uložit soubor“, „Změnit heslo“, oddělovač, „Uložit bez šifrování“,
- přiblížení, oddálení a celý strom jako tři tlačítka v levém dolním rohu plochy.

**Není v přískoku:**
- změny dat, formátu souboru, rozvržení stromu a chování funkcí (co která akce udělá, dotazy, formuláře, hesla),
- nové funkce a klávesové zkratky (např. Ctrl+S), zobrazení procenta přiblížení, posuvník měřítka,
- změny detailu osoby, dialogů, barev, písem a karet,
- mobilní zobrazení, dotykové ovládání a tisk (010); okna užší než 600 px,
- nové závislosti a cizí zdroje.

Tato story nahrazuje dřívější umístění tlačítek ze story 016 (AC4, R5).

## Akceptační kritéria
- AC1: Pod hlavičkou je jediná lišta s prvky v pořadí „Soubor“, „Uložit soubor“, oddělovač, „Přidat osobu“, oddělovač, „Hledat osobu“. Jiná lišta ani tlačítka měřítka nad plochou nejsou. V oknech 1280 × 720 i 800 × 600 je lišta na jednom řádku.
- AC2: Nabídka „Soubor“ je po spuštění zavřená. Otevřená obsahuje v tomto pořadí „Nový rodokmen“, „Otevřít soubor“, „Uložit soubor“, „Změnit heslo“ (jen když si aplikace heslo pamatuje), oddělovač a ztlumeněji psané „Uložit bez šifrování“; položky mají dnešní ikonky a popisky. „Uložit soubor“ v nabídce dělá totéž co tlačítko v liště, které tam zůstává.
- AC3: Klik na „Soubor“ nabídku otevře a další klik ji zavře; zavře ji i klik kamkoli mimo ni. Otevřená nabídka leží nad plochou i detailem, nepohne stromem a nezmění velikost plochy.
- AC4: Klávesnicí: Enter, mezerník a šipka dolů na „Soubor“ otevřou nabídku s fokusem na první položce, šipka nahoru na poslední. Šipky procházejí položky dokola, Home a End skočí na krajní, Enter a mezerník položku spustí. Escape nabídku zavře a vrátí fokus na „Soubor“ (otevřený detail zůstane). Tab a Shift+Tab nabídku zavřou a fokus pokračuje dál. Šipky v nabídce neposouvají strom a fokus je vždy vidět.
- AC5: Výběr položky nabídku zavře a udělá totéž co dnešní tlačítko. Po zrušeném formuláři, dialogu hesla nebo dotazu a po akci, která jinam fokus neposílá, je fokus na tlačítku „Soubor“; po zrušeném výběru souboru také. Fokus nikdy nezůstane na skryté položce.
- AC6: „Neuložené změny“ jsou vidět v hlavičce i při otevřené nabídce. Dotaz na zahození („Nový rodokmen“, „Otevřít soubor“), varování před nešifrovaným uložením a varování při zavření záložky fungují beze změny.
- AC7: Během přípravy stromu, otevírání a ukládání jsou „Uložit soubor“, „Přidat osobu“ a všechny položky nabídky nedostupné: ztlumené, dosažitelné klávesnicí a jejich spuštění nic neudělá. Nabídku samotnou otevřít jde.
- AC8: Bez vykresleného stromu (příprava, „Strom se nepodařilo zobrazit.“) lišta obsahuje „Soubor“, „Uložit soubor“ a „Přidat osobu“; hledání, tlačítka měřítka ani legenda nejsou vidět. Po chybě jde nabídkou otevřít jiný soubor nebo založit nový. Tlačítka lišty po dokončení přípravy zůstanou na místě a neztratí fokus.
- AC9: V levém dolním rohu plochy jsou pod sebou tlačítka „+“, „−“ a „celý strom“ (jen symbol; název „Přiblížit“, „Oddálit“, „Zobrazit celý strom“ je v bublině i pro čtečku). Dělají totéž co dnes, klávesy a kolečko myši na ploše také. Jejich stisk nepohne stromem tažením, neotevře ani nezavře detail.
- AC10: Tlačítka měřítka jsou celá vidět a použitelná i s otevřeným detailem v okně 800 × 600.
- AC11: Legenda obou čar je v hlavičce vpravo, má stejné texty a vzory čar jako dosud a je vidět jen se stromem.
- AC12: Tab prochází v pořadí „Soubor“, „Uložit soubor“, „Přidat osobu“, hledání, plocha stromu, „+“, „−“, „celý strom“, detail. Zavřené položky nabídky v pořadí nejsou.
- AC13: V oknech 1280 × 720, 800 × 600 a při šířce 600 px (tam se lišta smí zalomit) nemá stránka posuvník, nic není uříznuté ani se nepřekrývá a otevřená nabídka i seznam hledání jsou celé v okně, i s dlouhým názvem souboru.
- AC14: Jediný nový text je „Soubor“. Data, uložený soubor, dotazy a hlášení se nemění, v sestavené aplikaci konzole nehlásí porušení CSP a nepřibyla závislost. Automatické testy projdou; upravit se smí jen to, co čte rozmístění a značky lišt, ne očekávané výsledky akcí.

## Testovací scénáře
Výchozí stav: sestavená aplikace (`npm run build`, `npm run preview`) s ukázkovým stromem, okno 1280 × 720.

1. Porovnat obrazovku s návrhem → hlavička s legendou, jedna lišta, tlačítka měřítka vlevo dole, strom má víc místa.
2. Myší otevřít „Soubor“, zavřít druhým klikem; znovu otevřít a kliknout na prázdnou plochu, na kartu a do pole hledání → nabídka se vždy zavře, strom se otevřením nehne.
3. Jen klávesnicí: Tab od začátku stránky po detail; na „Soubor“ Enter, šipky dokola, Home, End, Escape; znovu šipka nahoru a Tab → pořadí a fokus podle AC4 a AC12.
4. S otevřeným detailem otevřít nabídku a stisknout Escape → zavře se jen nabídka; další Escape zavře detail.
5. S neuloženou změnou: z nabídky „Nový rodokmen“ a „Otevřít soubor“ → dotaz; „Zrušit“ nic nezmění, fokus na „Soubor“. „Zahodit“ pokračuje.
6. „Otevřít soubor“ a zrušit okno výběru; poté otevřít zašifrovaný soubor a dialog hesla zrušit; neplatný soubor z `examples/` → fokus na „Soubor“, u neplatného souboru hlášení, které jde zavřít.
7. Uložit s heslem z nabídky „Soubor“ → dialog hesla a stažení jako z tlačítka v liště, fokus na „Soubor“; v nabídce přibude „Změnit heslo“; změnit heslo a zrušit dialog; „Uložit bez šifrování“ zrušit i potvrdit → stáhne se jen po potvrzení, fokus na „Soubor“.
8. Obnovit stránku a hned otevřít nabídku (stav přípravy; chybu rozvržení ověří automatický test) → položky nedostupné, nic nespustí; po přípravě fungují.
9. „+“, „−“ a „celý strom“ v rohu, také s otevřeným detailem, a klávesy +, −, 0 na ploše → stejné chování jako dosud, detail se nezavře.
10. Okno 800 × 600 a šířka 600 px, dlouhý název souboru, otevřený detail, nabídka a hledání `vzorn` → AC13.
11. S neuloženou změnou zavřít záložku s otevřenou nabídkou → varování prohlížeče.

## Technický návrh (stručně)
- `ui/FileBar.tsx`: tlačítko „Soubor“ s nabídkou (vzor menu button), „Uložit soubor“ vedle i jako položka nabídky (stejné `onSave`, `opener` je tlačítko „Soubor“). Rozhraní `Props` zachovat (testy komponentu nahrazují). Logiku kláves jako čistou funkci (obdoba `searchState.ts`).
- Lištu drží `App`, mimo `TreeContent` s `key={shown.id}`, jinak se po otevření souboru znovu vytvoří a ztratí fokus. Hledání potřebuje `goTo` z `TreeView` (např. přes ref) a s novým stromem se má vymazat jako dosud.
- `ui/TreeView.tsx`: tlačítka měřítka jako sourozenec plochy `.stage` (ne potomek, jinak je zachytí tažení), legenda se přesune do hlavičky.
- `ui/styles.css`: nabídka a plovoucí tlačítka; styl hlavního a nenápadného tlačítka třídou místo pozice (upravit i `conventions.md`).
- `ui/strings.ts`: text „Soubor“. Model a `io` beze změny, datový model beze změny.

**Rizika:**
- Skryté pole `input[type=file]` musí zůstat v stránce i po zavření nabídky a `click()` na něm i stažení musí běžet přímo z kliknutí.
- Dialogům se jako `opener` předává tlačítko „Soubor“, ne položka; u uložení bez šifrování na něj přesunout fokus před dotazem.
- Seznam hledání začíná nově dál vpravo, jeho šířka (`100vw - 14rem`) přestane platit.
- Hlášení o chybě leží dole přes plochu a dočasně zakryje tlačítka měřítka; musí zůstat nad nimi a jít zavřít.
- Testy čtoucí značky lišt (`story016.acceptance`, `addPerson`, `openFamily`, `App`) bude potřeba upravit.

Po přískoku doplnit `architecture.md` (lišta, nabídka) a `conventions.md`.

## Bezpečnostní poznámky
- Šifrování, CSP ani práce se soubory se nemění; ikonky jsou dál vlastní inline SVG.
- „Uložit bez šifrování“ zůstává oddělené, se stejným potvrzením a fokusem na bezpečné volbě; tlačítko „Uložit soubor“ je viditelné, aby bylo šifrované uložení nejsnazší.
- Soubor návrhu je samostatná ukázka se smyšlenými jmény, do aplikace se nesestavuje.

## Body k rozhodnutí
Varianty jsou nakreslené v návrhu pod stejným označením. Kritéria výše platí pro doporučené (A); po rozhodnutí se případně upraví.

**H1. Kde má být „Uložit soubor“?**
- A: viditelné tlačítko v liště, v nabídce není. Uložení na jeden klik, hned vedle upozornění na neuložené změny.
- B: jen v nabídce „Soubor“. Nejčistší lišta, ale uložení na dva kliky a snáz se na něj zapomene.
- C: na obou místech. Dvě stejná tlačítka.
- Doporučení: A.

**H2. Zůstane název a stav souboru na vlastním řádku?**
- A: ano, hlavička a pod ní jedna lišta. Dlouhý název souboru nerozbije ovládání.
- B: všechno v jednom řádku (název, ovládání, stav). Ušetří asi 40 px výšky, ale v užším okně nebo s dlouhým názvem se řádek zalomí a legenda by musela do plochy (H4 B).
- Doporučení: A.

**H3. Jak a kde mají být tlačítka přiblížení?**
- A: vlevo dole, pod sebou, jen symboly. Detail je vpravo, takže je nikdy nezakryje.
- B: vpravo dole, obvyklé z mapových aplikací; při otevřeném detailu se posunou doleva od panelu, takže mění místo.
- C: vlevo dole vedle sebe s popisky jako dnes. Srozumitelnější, ale zakryje víc stromu.
- Doporučení: A.

**H4. Kam s legendou čar?**
- A: do hlavičky vpravo. Nikdy nezakrývá strom.
- B: plovoucí v levém horním rohu plochy. Je u čar, ale může zakrýt karty.
- Doporučení: A.

Rozhodnutí uživatele (2026-12-30): H1 A, H2 A, H3 A, H4 A („vše podle doporučení“). AC platí beze změny. Po uživatelském testu se H1 změnilo na C (viz „Rozhodnutí uživatele“ na konci).

## Implementační poznámky
**Co a proč**
- `App` drží jednu lištu mimo `TreeContent`; strom jí dává `goTo` a `closeDetail` přes `ref` (`TreeHandle`). Legenda je v `ui/Legend.tsx` v hlavičce; bez stromu je vykreslená neviditelně, aby si držela místo a lišta po přípravě neposkočila (AC8).
- `ui/FileBar.tsx`: nabídka „Soubor“ (menu button) a „Uložit soubor“; rozhraní `Props` zachováno, přibylo jen nepovinné `onEscape`. Klávesy řeší `ui/menuState.ts`.
- `ui/TreeView.tsx`: tlačítka měřítka jako sourozenec plochy.
- Seznam hledání posouvá doleva `popupShift`, pole se v užším okně trochu zúží (jinak by se lišta v okně 800 px zalomila o 4 px).
- Hlavní a nenápadné tlačítko má třídu místo selektoru podle pozice.
- Nabídka se zavře i tehdy, když fokus převezme něco jiného (typicky dialog během otevírání souboru). Ztráta fokusu „do ničeho“ (klik na tlačítko v Safari a Firefoxu) ji nezavírá.
- V okně užším než 800 px má hledání vlastní řádek a oddělovač před ním se skryje (jen CSS).

**Po uživatelském testu (AC2):** „Uložit soubor“ je i položkou nabídky mezi „Otevřít soubor“ a „Změnit heslo“, se stejnou ikonkou, popiskem a `onSave` jako tlačítko v liště. Jako `opener` dostane tlačítko „Soubor“, takže se na něj po uložení nebo zrušeném dialogu hesla vrátí fokus. Nedostupnost a klávesy má společné s ostatními položkami. Návrh `018-mockup.html` zůstal beze změny, položku neukazuje. Recenze a výsledek testování níže jsou z doby před touto úpravou. Po úpravě prošly lint, typecheck, testy 764/764 a build; v bezhlavém Edge v 800 × 600 ověřeno spuštění položky klávesnicí, dialog hesla, návrat fokusu na „Soubor“ po jeho zrušení a nabídka celá v okně.

**Nad rámec znění AC (kvůli scénáři 4):** Escape na tlačítku „Soubor“ se zavřenou nabídkou zavře detail. Bez toho by po zavření nabídky druhý Escape neudělal nic, protože fokus je mimo plochu a detail.

**Testy:** nové `menuState.test.ts` a `story018.test.tsx`. Upravené jen čtení značek: `story016.acceptance` (pořadí lišt a „druhá lišta“ nahrazeny testy 018, počet tlačítek s ikonkou o tlačítko „Soubor“), `addPerson` (atributy tlačítek; klik na nedostupné prochází i vnořené prvky), `App` (hledání a legenda už nejsou v `TreeContent`).

**Ověřeno při vývoji v bezhlavém Edge na sestavené aplikaci:** jeden řádek lišty v 1280 × 720 a 800 × 600 (i s dlouhým názvem souboru), bez posuvníku i při 600 px, nabídka a hledání v okně, tlačítka měřítka s otevřeným detailem, klávesy a pořadí Tab podle AC4 a AC12, klik mimo, fokus po formuláři, dotazu, dialogu hesla a neplatném souboru, stažení nešifrované i šifrované, varování při opuštění stránky; konzole bez porušení CSP.

**Neověřeno:** Firefox a Safari, čtečka obrazovky, skutečné systémové okno výběru souboru a jeho zrušení (v bezhlavém prohlížeči jen ověřeno, že se vyžádá a fokus je na „Soubor“), zavírání nabídky klikem v Safari a Firefoxu (jen napodobeno odebráním fokusu).

**Po recenzi (1. kolo), ověřeno v bezhlavém Edge na sestavené aplikaci:** tlačítka lišty mají ve stavech příprava, chyba i hotový strom shodné souřadnice v 1280 × 720, 800 × 600 a 600 × 700 (stavy příprava a chyba vyvolány náhradou `setTimeout`); bez posuvníku. Nabídka se zavře po zobrazení dialogu hesla, fokus se pak vrátí na „Soubor“.

**Jak ručně vyzkoušet:** `npm run build`, `npm run preview` a testovací scénáře 1–11 výše.

## Recenze
**1. kolo (developer-b, 2026-12-30): PŘEPRACOVAT**

Lint, typecheck a build prošly, testy 761/761 (první běh trval přes dvě hodiny a 9 testů v něm selhalo; opakovaný běh za 15 s prošel celý, příčina tedy zjevně v prostředí).

**Blokující**
1. `src/ui/App.tsx:349` (AC8) – legenda se vykreslí v hlavičce až se stromem a v užším okně ji zalomí na další řádek. V 800 × 600 s ukázkovými daty je pak lišta asi o 33 px níž než bez legendy, takže tlačítka po dokončení přípravy nezůstanou na místě (ověřeno snímkem sestavené aplikace: horní lišta v 1280 × 720 na y ≈ 70, v 800 × 600 pod legendou na y ≈ 104). Návrh: místo pro legendu držet i bez stromu (vykreslit ji vždy a bez stromu jí dát `visibility: hidden`, čímž zůstane skrytá i pro čtečku) a upravit test `story018.test.tsx`, který ověřuje, že legenda v HTML není. Jiné řešení, při kterém se lišta nepohne, je také v pořádku.

**Drobnosti** (neblokují)
1. `src/ui/FileBar.tsx:79` – nabídka se zavírá jen klávesou a stiskem ukazatele. Otevře-li ji uživatel klávesnicí během otevírání souboru a mezitím se ukáže dialog (heslo, zahození), zůstane pod ním otevřená i po zavření dialogu, s fokusem na „Soubor“. Návrh: zavřít ji i při `blur`, kdy fokus odejde mimo `.file-menu`.
2. `src/ui/styles.css` (`.toolbar`, `.separator`) – při 600 px může oddělovač zůstat osamocený na konci řádku. Jen vzhled, AC13 to neporušuje.

**Posouzené odchylky**
- Escape na „Soubor“ se zavřenou nabídkou zavře detail: v pořádku, vyžaduje to scénář 4 a je to zapsané v poznámkách. Fokus přitom přejde na plochu stromu jako u jiných zavření detailu klávesou Escape.
- Zúžení pole hledání a `popupShift`: přiměřené, jednoduché, `popupShift` má test.

**Bez výhrad:** klávesy a fokus nabídky, nedostupné položky, pole souboru mimo nabídku a `click()` přímo z kliknutí, `opener` pro dialogy, lišta mimo `TreeContent` a `TreeHandle`, vymazání hledání s novým stromem, tlačítka měřítka mimo plochu, bezpečnost (CSP, práce s daty a heslem beze změny, žádná nová závislost). Úpravy starých testů ověřování neoslabily: odstraněné testy pořadí a „druhé lišty“ nahrazuje `story018.test.tsx` (stavy ready, loading, error, s heslem i bez), test kliknutí na nedostupná tlačítka je po úpravě prochází i vnořená a hlídá jejich počet.

**2. kolo (developer-b, 2026-12-30): SCHVÁLENO**

Posouzen jen commit `4500abd`. Lint, typecheck a build prošly, testy 763/763.

- Blokující 1 (AC8): vyřešeno. Legenda je v hlavičce ve všech stavech se stejným obsahem, takže se hlavička po přípravě nezalomí jinak; bez stromu je skrytá přes `visibility: hidden` i pro čtečku (AC11). V prohlížeči recenzent znovu neměřil, opírá se o kód a měření v implementačních poznámkách.
- Drobnost 1 (nabídka pod dialogem): vyřešeno přes `onBlur` a `focusLeft`. Přesun fokusu uvnitř nabídky, Tab, klik na položku i ztráta fokusu „do ničeho“ se chovají jako dřív (AC4, AC5).
- Drobnost 2 (osamocený oddělovač): vyřešeno; pravidlo platí jen pod 800 px, takže jeden řádek v 800 × 600 nemění (AC13).

Nové blokující ani drobné výhrady nejsou.

**3. kolo (developer-b, 2026-12-30): SCHVÁLENO**

Posouzen jen commit `157d255` („Uložit soubor“ i v nabídce, upravené AC2). Lint a typecheck prošly, testy 764/764. Build recenzent nespouštěl, aby nepřepsal `dist` pod běžícím náhledem.

- AC2: splněno. Položka je mezi „Otevřít soubor“ a „Změnit heslo“, má stejnou ikonku a popisek a volá stejné `onSave` přímo z kliknutí; dialog hesla dostane jako `opener` tlačítko „Soubor“ (AC5), nedostupnost a klávesy sdílí s ostatními položkami (AC4, AC7). Tlačítko v liště zůstalo.
- Bezpečnost a architektura: ukládání, šifrování ani práce s daty se nemění. Upravené testy jen počítají o tlačítko víc.

**Drobnost** (neblokuje)
1. `src/ui/story018.test.tsx:125` – žádný test neověřuje, že dostupná položka „Uložit soubor“ v nabídce opravdu volá `onSave`; porovnává se jen ikonka a popisek, takže záměna za `choose(onSavePlain)` by testy prošla. Návrh: v testu kliknout na položku s `busy={false}` (obdobně jako test nedostupných tlačítek v `addPerson.test.tsx`) a ověřit, že proběhlo jen uložení.

## Výsledek testování
Tester, 2026-12-30, commit `1a8ecf0`. **Verdikt: PROŠLO.** Závady: žádné.

**Automatické kontroly:** `npm run lint` bez chyb, `npm run typecheck` bez chyb, `npm test` 763/763 (59 souborů, 17 s), `npm run build` prošel (jen dřívější upozornění na velikost balíčku).

**Prohlížeč:** bezhlavý Microsoft Edge (DevTools protokol, skutečné události klávesnice a myši) nad čerstvě sestaveným `dist`. `vite preview` druhou instanci nepustí, dokud na portu 4173 běží cizí server, proto `dist` servíroval dočasný statický server na portu 4191 (po testu zastaven, server na 4173 zůstal). Ověřeno, že se načetly soubory právě z tohoto sestavení. Nové automatické testy jsem nepřidával, `story018.test.tsx` a `menuState.test.ts` pokrývají vše, co jde ověřit bez prohlížeče.

| AC | Verdikt | Důkaz |
|---|---|---|
| AC1 | SPLNĚNO | `story018.test.tsx` (obsah a pořadí lišty); v 1280 × 720 a 800 × 600 je lišta na jednom řádku, i s dlouhým názvem souboru; nad plochou není nic dalšího (scénář 1). |
| AC2 | SPLNĚNO | `story018.test.tsx`; po spuštění zavřená, položky s ikonkami, oddělovač, „Uložit bez šifrování“ tlumenou barvou; „Změnit heslo“ přibylo po uložení s heslem. „Uložit soubor“ v nabídce ověřeno znovu po úpravě (viz doplnění pod tabulkou). |
| AC3 | SPLNĚNO | Scénář 2: druhý klik a klik na prázdnou plochu, kartu, pole hledání i hlavičku nabídku zavřel; transformace stromu a rozměr plochy po otevření beze změny; nabídka leží nad detailem. |
| AC4 | SPLNĚNO | `menuState.test.ts`; scénáře 3 a 4: Enter, mezerník a šipka dolů na první položku, šipka nahoru na poslední, šipky dokola, Home, End, Enter a mezerník spouštějí, Escape zavře jen nabídku (detail zůstal, druhý Escape ho zavřel), Tab a Shift+Tab nabídku zavřou, strom se nepohnul, rámeček fokusu 3 px. |
| AC5 | SPLNĚNO | Fokus na „Soubor“ po zrušeném formuláři, výběru souboru, dotazu na zahození, dotazu před nešifrovaným uložením i jeho potvrzení, dialogu změny hesla (zrušeném i dokončeném), dialogu hesla u otevírání a po neplatném souboru; nikdy nezůstal na skryté položce. |
| AC6 | SPLNĚNO | „Neuložené změny“ vidět při otevřené nabídce; dotaz „Zahodit změny?“ u „Nový rodokmen“ i „Otevřít soubor“ (Zrušit nic nezmění, Zahodit pokračuje); nešifrovaný soubor se stáhl až po potvrzení; znovunačtení stránky s otevřenou nabídkou vyvolalo varování `beforeunload`. |
| AC7 | SPLNĚNO | Testy „a busy page“; stav přípravy (pozdržené `setTimeout`): všech pět prvků `aria-disabled`, průhlednost 0,5, dostupné klávesnicí, Enter, mezerník ani klik nic nespustily (žádný dialog, výběr souboru ani stažení), nabídka jde otevřít. Otevírání a ukládání v prohlížeči zvlášť nezkoušeno, používají stejný příznak `busy`. |
| AC8 | SPLNĚNO | Testy „loading“ a „error“; při přípravě v 1280 × 720, 800 × 600 a 600 × 700 má lišta stejnou polohu a výšku jako s hotovým stromem, fokus na „Uložit soubor“ po dokončení zůstal. Stav chyby rozvržení ověřuje jen automatický test. |
| AC9 | SPLNĚNO | Test „the zoom buttons“; scénář 9: tlačítka dávají stejnou transformaci jako klávesy +, −, 0 (i s detailem), tažení začaté na tlačítku ani klik na okraj skupiny strom ani detail nezmění, kolečko funguje. |
| AC10 | SPLNĚNO | 800 × 600 s detailem: tlačítka končí na x = 70, detail začíná na x = 431, nic je nepřekrývá. |
| AC11 | SPLNĚNO | Test „the legend“; snímky: v hlavičce vpravo, oba vzory čar, při přípravě neviditelná. |
| AC12 | SPLNĚNO | Tab: „Soubor“, „Uložit soubor“, „Přidat osobu“, hledání, plocha, „+“, „−“, „celý strom“; s otevřeným detailem následuje „Zavřít detail“. Položky zavřené nabídky v pořadí nejsou. |
| AC13 | SPLNĚNO | 1280 × 720, 800 × 600 a 600 × 700 s dlouhým názvem souboru a detailem: bez posuvníku, žádný prvek mimo okno, uříznutý ani překrývající jiný; nabídka i seznam hledání (`vzorn`, `zkuš`) celé v okně. Při 600 px má hledání vlastní řádek. |
| AC14 | SPLNĚNO | `git diff main...HEAD`: v `strings.ts` jen `fileMenu`, beze změny `package.json`, `src/model`, `src/io`; konzole bez chyb a porušení CSP; jen požadavky na vlastní soubory aplikace; testy 763/763. |

**Soubory a šifrování (kontrola navíc):** špatné heslo i soubor se změněným bajtem odmítnuty hlášením „Špatné heslo, nebo je soubor poškozený.“, stažený šifrovaný soubor neobsahuje jméno čitelně, žádný odchozí požadavek s daty.

**Krátká regrese:** přidání osoby, založení nového rodokmenu, hledání s přechodem na osobu, detail, otevření šifrovaného souboru; hledání se s novým stromem vymazalo.

**Poznámka (není závada této story):** po „Zavřít hlášení“ u neplatného souboru zůstane fokus na stránce, ne na některém tlačítku. `LoadError.tsx` se v této story neměnil.

**Neověřeno:** Firefox a Safari, čtečka obrazovky, skutečné systémové okno výběru souboru a jeho zrušení (v testu jen zachycen požadavek na něj), velký strom (rozvržení se neměnilo).

**Doplnění po úpravě AC2 (tester, 2026-12-30, commit `157d255`): PROŠLO.** Závady: žádné. Ověřena jen položka „Uložit soubor“ v nabídce (AC2, pro ni AC5 a AC7); ostatní verdikty platí z testování výše.

- Lint a typecheck bez chyb, testy 765/765. Přibyl test ve `story018.test.tsx` (drobnost ze 3. kola recenze): položka spustí jen uložení, ne uložení bez šifrování, a jako `opener` předá tlačítko „Soubor“, na které nejdřív přesune fokus.
- AC7: test nedostupných tlačítek v `addPerson.test.tsx` klikne i na novou položku a nic se nespustí.
- AC5, bezhlavý Edge nad náhledem na portu 4173 (soubory shodné se sestavením z aktuálního zdroje): položka spuštěná klávesnicí otevřela dialog „Nastavit heslo“, po potvrzení zkušebního hesla se stáhl `rodokmen.rodokmen` (čitelné jméno v něm není) a fokus skončil na „Soubor“; v nabídce přibylo „Změnit heslo“. Druhé uložení myší z nabídky (první soubor předtím smazán) stáhlo soubor bez dialogu, fokus opět na „Soubor“.
- Konzole bez chyb (jen informativní hlášení Edge o poli hesla mimo formulář), požadavky jen na vlastní soubory aplikace.

## Návod pro uživatelský test
Spuštění: `npm run build`, pak `npm run preview` a otevřít adresu, kterou příkaz vypíše (pokud už starý náhled běží, nejdřív ho ukončete). Zkoušejte jen se smyšlenými daty.

1. Prohlédněte obrazovku: nahoře název a legenda čar, pod nimi jedna lišta, vlevo dole na ploše tlačítka „+“, „−“ a „celý strom“. Porovnejte s `docs/design/018-mockup.html`.
2. Otevřete a zavřete „Soubor“; zkuste i klik mimo nabídku. Strom se nemá pohnout.
3. Klávesnicí: Tab na „Soubor“, Enter, šipky, Escape.
4. Otevřete detail osoby, pak nabídku: první Escape zavře nabídku, druhý detail.
5. Přidejte osobu, pak „Soubor“ a „Nový rodokmen“: má přijít dotaz na zahození, „Zrušit“ nic nezmění.
6. „Soubor“ a „Otevřít soubor“: okno výběru zavřete bez výběru, potom otevřete `examples/004/chyba-neni-json.json` a hlášení zavřete.
7. „Soubor“ a „Uložit soubor“ se zkušebním heslem (stejně funguje tlačítko v liště): po uložení je fokus na „Soubor“ a v nabídce přibude „Změnit heslo“. Vyzkoušejte „Uložit bez šifrování“, zrušit i potvrdit.
8. Vyzkoušejte tlačítka přiblížení, také s otevřeným detailem.
9. Zúžete okno (zhruba na polovinu obrazovky) a hledejte `vzorn`: nic nemá být uříznuté ani mimo okno.
10. S neuloženou změnou zkuste zavřít záložku: prohlížeč má varovat.

Pokud používáte Firefox nebo Safari, projděte v něm body 2 a 3, tam to ověřeno není.

## Rozhodnutí uživatele
2026-12-30, po uživatelském testu: vráceno k úpravě – „Uložit soubor“ má být i v nabídce „Soubor“ (H1 se mění z A na C), tlačítko v liště zůstává. Upraveno AC2.
2026-12-30: schváleno („schvaluji, zařaď do main“).
