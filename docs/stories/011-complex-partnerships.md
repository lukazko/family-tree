# Story 011 – Tři a více partnerů jedné osoby

**Stav:** čeká na uživatele (recenze schválena, test prošel); body R1–R3 rozhodnuty 2026-12-30. Analýza přepracována 2026-12-30 podle stavu po story 018.
**Větev:** `story/011-complex-partnerships`
**Implementátor / recenzent:** developer-b / developer-a

## Příběh
Jako uživatel chci u jedné osoby zapsat a ve stromu vidět tři a více partnerů, abych mohl zachytit skutečnou rodinu a aplikace mi takovou úpravu ani soubor neodmítla.

## Rozsah
V přískoku:
- zobrazení libovolného počtu partnerů jedné osoby, i když mají partneři další partnery,
- povolení třetího a dalšího partnera všude, kde se dnes odmítá (přidání, propojení, doplnění druhého rodiče, otevření souboru),
- smyšlené zkušební soubory v `examples/011/` (R3).

**Není v přískoku** (rozhodnutí uživatele, 2026-12-28; zůstává zakázané se stávajícími hláškami):
- kruh partnerů,
- stejná dvojice zapsaná dvakrát,
- jeden partner potomkem druhého, i přes další partnerství (vztah s rodičem i s jeho dítětem; dva páry, které by stály navzájem nad sebou).

Dále ne: ruční přesouvání karet nebo volba pořadí partnerů, zrychlení rozvržení (012), tisk a mobil (010), změna formátu souboru.

Platí varianty R1a (s obloučky v místě křížení), R2a a R3a.

## Pravidla zobrazení
Každá osoba je ve stromu dál právě jednou. Partneři stojí v jedné řadě. Vedle osoby se vejdou jen dva; ke každému dalšímu vede čára pod kartami:

```
 [3. partner] [1. partner]──[ Osoba ]──[2. partner] [4. partner]
      └──────────────────────┘  └──────────────────────┘
```

- U osoby se třemi a více partnery se řadí podle data sňatku (bez data na konec, v pořadí z dat): první vlevo vedle ní, druhý vpravo, třetí dál vlevo, čtvrtý dál vpravo atd.
- Má-li partner další partnery, stojí za ním směrem od osoby. Mají-li tři a více partnerů dvě osoby, které jsou spolu partnery, pořadí podle data nemusí jít dodržet u obou.
- Děti vedou od čáry svého partnerství. Děti bez známého druhého rodiče vedou od karty jako dnes.
- Čáry různých partnerství se smějí křížit, ale nevedou po sobě ani přes kartu. V místě křížení je oblouček („můstek“); větvení bez obloučku znamená spoj.
- Rodina, kde má každý nejvýše dva partnery, vypadá přesně jako dnes.

## Akceptační kritéria
**Úpravy a soubor**
- AC1: V detailu osoby se dvěma partnery je „Přidat partnera“ dostupné; nová osoba i osoba ze stromu se jako třetí (i čtvrtý) partner přidá bez hlášky o omezení a strom se překreslí.
- AC2: Jde doplnit druhého rodiče dítěti (nové i existující osoby) i tehdy, když se tím některému z rodičů zvýší počet partnerů na tři a více.
- AC3: Soubor s osobou se třemi a více partnery se otevře, a po uložení (šifrovaně i bez šifrování) a novém otevření obsahuje tytéž osoby a partnerství.
- AC4: Kruh partnerů, stejná dvojice dvakrát a jeden partner potomkem druhého se dál odmítnou při úpravě i při otevření souboru stávající hláškou, a to i tehdy, když má některý ze zúčastněných tři a více partnerů. Hláška o kruhu v souboru jmenuje osobu, která v kruhu opravdu je.

**Zobrazení**
- AC5: U osoby se 3, 4 a 10 partnery je každá osoba ve stromu právě jednou, všichni partneři v téže řadě jako ona a každá dvojice je spojena vlastní čarou, kterou lze sledovat od jedné karty ke druhé.
- AC6: Pořadí partnerů u osoby se třemi a čtyřmi partnery odpovídá pravidlu o datu sňatku.
- AC7: Děti každého partnerství vedou jen od jeho čáry a jsou níž než rodiče; platí to i pro adoptované (přerušovaná čára není překryta plnou) a pro děti bez druhého rodiče u téže osoby.
- AC8: Žádné dvě karty se nepřekrývají, žádná čára nevede přes kartu a čáry různých partnerství nesdílejí úsek (křížení je dovoleno).
- AC9: Snubní kroužky jsou u každé dvojice s datem sňatku, i u dvojice spojené čarou pod řadou, a je poznat, ke které čáře patří.
- AC10: Zobrazí se i dva lidé s třemi partnery, kteří jsou spolu partnery, a řada, kde má partner partnera dalšího partnera (bez kruhu).
- AC11: Rozvržení strom bez osoby se třemi a více partnery nezmění: ukázková rodina má stejné polohy karet a čar jako před přískokem.

- AC15: V každém místě, kde se kříží čáry, které spolu nesouvisí (i čáry mezi generacemi), má jedna z nich oblouček; ve spoji oblouček není. Strom bez křížení se kreslí jako dnes.

**Obecné**
- AC12: Detail osoby se třemi a více partnery ukazuje všechna partnerství podle data, děti po skupinách podle druhého rodiče a u přidání dítěte nabízí v „S kým“ všechny partnery.
- AC13: Žádná knihovna navíc, ELK dál dostává jen pořadová id a rozměry, `npm run lint`, `typecheck`, `test` a `build` projdou.
- AC14: `architecture.md`, `data-model.md`, `decisions.md` a `backlog.md` (včetně „Omezení MVP“) odpovídají novému stavu.

## Testovací scénáře
```powershell
cd c:\Users\lukas\github-local\family-tree
npm ci
npm run build
npm run preview
```
Otevřete `http://localhost:4173/`. Soubory jsou v `examples/011/` (R3).

1. **Nic se nezměnilo** (AC11): ukázkový strom po načtení vypadá jako dřív.
2. **Třetí partnerka v ukázce** (AC1, AC5, AC9): vyhledejte Karla Vzorného → „Přidat partnera“, nová osoba, datum sňatku 1960 → Karel je ve stromu jednou, k nové partnerce vede čára pod řadou s kroužky; Marie a Anna zůstávají vedle něj.
3. **Děti** (AC7, AC12): přidejte dvě děti, „S kým“ nabídne všechny tři partnerky; jedno s novou partnerkou a adoptované, druhé s Marií → každé vede od správné čáry.
4. **Čtvrtý a existující osoba** (AC1, AC5): propojte Karla s osobou ze stromu, která není jeho potomkem ani partnerem a nemá partnera → projde.
5. **Druhý rodič** (AC2): osobě se dvěma partnery přidejte dítě bez druhého rodiče a tomu pak „Přidat rodiče“ → projde.
6. **Smazání a zrušení** (AC11): zrušte přidaná partnerství (u dětí nejdřív odeberte vazbu) → zůstanou dva partneři vedle Karla a žádná čára pod řadou.
7. **Uložení** (AC3): uložte se třemi partnery, obnovte stránku a otevřete → stejný strom.
8. **Soubory** (AC3, AC5, AC6, AC8, AC10): otevřete `ok-tri-partneri.json`, `ok-deset-partneru.json`, `ok-dva-s-tremi-partnery.json` → zobrazí se, čáry lze sledovat, pořadí sedí.
9. **Stále zakázané** (AC4): osobu se třemi partnery zkuste spojit s partnerem jejího partnera (kruh) nebo s dítětem jejího partnera z jiného vztahu → vysvětlení, nic se nezmění. `examples/004/chyba-kruh-partneru.json`, `chyba-dvojice-dvakrat.json` a `chyba-partner-potomek.json` se dál odmítnou.

Ověřuje tester testy a čtením kódu: AC8 (i náhodně sestavené rodiny), AC11 (porovnání s rozvržením z `main`), AC13, AC14.

## Technický návrh (stručně)
### Kde se omezení dnes vynucuje
| Místo | Dnes | Změna |
|---|---|---|
| `model/rules.ts` `checkRelations` | kód `thirdPartner`; volá ho otevření souboru, `addRelative`, `linkRelative`, `editRelations` | kód zrušit |
| `model/rules.ts` `partnerChains` | jen řetězy; kruh se pozná podle nezařazené osoby | nahradit souvislými skupinami partnerů; kruh = skupina, kde partnerství není o jedno méně než osob |
| `model/layout.ts` `buildBlocks` | chyba, když partneři netvoří řetězy | blok = skupina partnerů s pořadím v řadě |
| `model/addRelative.ts` | `MAX_PARTNERS`, `partner.allowed`, `parentHasTwoPartners` | zrušit |
| `model/linkRelative.ts` | `thirdPartner` | zrušit |
| `ui/PersonPanel.tsx`, `ui/reasonText.ts`, `ui/RelationFields.tsx`, `ui/linking.ts` | důvod nedostupnosti | zjednodušit |
| `ui/relationTexts.ts`, `ui/errorMessage.ts`, `ui/strings.ts` | tři hlášky o dvou partnerech | zrušit |

Testy, které dnes očekávají odmítnutí třetího partnera, se upraví (`rules`, `layout`, `addRelative`, `linkRelative`, `openFamily`, `story015`, `examples`). `examples/004/chyba-tri-partneri.json` se stane platným: přesunout do `examples/011/ok-tri-partneri.json`.

### Proveditelnost s `elkjs`
- ELK neumí držet partnery vedle sebe ani vést čáru mezi uzly téže řady. Aplikace to už dnes obchází: skupina partnerů je pro ELK jeden uzel s pevnými porty a čáry mezi partnery kreslí sama.
- Pro R1a se tento postup jen rozšíří: širší blok a čáry pod kartami vlastní výpočet. Nová závislost není potřeba a knihovna se nemění.
- Bez kruhu tvoří partnerství strom, takže jdou osoby seřadit do řady tak, aby se čáry mezi partnery navzájem nekřížily (vnořují se do sebe). Křížit je budou jen čáry k dětem vnitřních dvojic.
- Čáry pod řadou potřebují svislé místo. Všechny bloky musí zůstat stejně vysoké, jinak ELK posune karty v řadě; výška se zvětší jen tehdy, když ve stromu taková čára je (AC11).
- `ui/TreeDrawing.tsx`: kroužky dnes leží uprostřed prvních dvou bodů čáry, u lomené čáry je nutné jiné umístění.
- Každá osoba má dál jednu kartu, takže výběr, posun, hledání ani detail se nemění. `relatives.ts` a datový model se nemění, `version` zůstává `1`.

**Rizika**
- Hlavní práce je pořadí v řadě a vedení čar pod ní; chyby se ukážou až u kombinací, proto náhodný test musí kontrolovat i AC8.
- Při mnoha partnerech vznikne široký blok, vyšší řady a dlouhé čáry; u 10 partnerů bude čitelnost slabší. Posoudí uživatel.
- Křížení čáry k dětem s čárou k dalšímu partnerovi může vypadat jako spoj.
- Široký blok může u rodičů jednotlivých partnerů vést k dlouhým a křížícím se čarám shora.
- Proveditelnost je posouzena jen čtením kódu, bez zkoušky s knihovnou.
- Starší sestavení nový soubor s třemi partnery odmítne srozumitelnou hláškou; data se neztratí.

**Rozdělení:** není potřeba. Povolení v úpravách bez zobrazení nemá samostatnou hodnotu a zobrazení bez povolení nejde vyzkoušet.

## Bezpečnostní poznámky
- Zkušební soubory obsahují jen smyšlené osoby.
- Kontrola souboru se uvolňuje jen o počet partnerů; ostatní kontroly i limity (5 MB, 1000 osob) zůstávají. Osoba s velmi mnoha partnery nesmí rozvržení shodit ani zacyklit.
- Data jdou do stránky jen jako text, CSP se nemění, nic se neodesílá ani neloguje.

## Body k rozhodnutí

**R1 – Jak ukázat třetího a dalšího partnera?**
- a) Osoba jen jednou, ke vzdálenějším partnerům vede čára pod řadou (obrázek výše). Nikdo se neopakuje a hledání i detail fungují jako dnes; čáry jsou delší a čára k dětem může jinou čáru křížit.
- b) Osoba se zobrazí znovu vedle dalšího partnera, obě karty se značkou `2×`. Čáry jsou krátké a bez křížení, ale vypadá to jako dva lidé, mění se legenda, výběr, hledání a ovládání klávesnicí a je to víc práce.
- Doporučení: **a**.
- Rozhodnutí uživatele: a, v místě křížení oblouček (2026-12-30).

**R2 – V jakém pořadí mají partneři stát?**
- a) Po obou stranách osoby: první sňatek vlevo, druhý vpravo, třetí dál vlevo, čtvrtý dál vpravo. Čáry jsou nejkratší, ale pořadí se nečte zleva doprava.
- b) Osoba vlevo a partneři vpravo od ní v pořadí sňatků. Čte se přirozeně, ale čáry jsou delší a řady vyšší; u dvou partnerů by se dnešní vzhled neměnil.
- Doporučení: **a**.
- Rozhodnutí uživatele: a (2026-12-30).

**R3 – Na čem to vyzkoušíte?**
- a) Zkušební soubory v `examples/011/` a přidání partnera v ukázce; vestavěná ukázka se nemění.
- b) Přidat do vestavěné ukázky jednu smyšlenou osobu se třemi partnery: je to vidět hned po otevření, ale změní se dosavadní strom (a s ním AC11).
- Doporučení: **a**.
- Rozhodnutí uživatele: a (2026-12-30).

## Implementační poznámky
**Co a proč**
- `model/rules.ts`: kód `thirdPartner` zrušen; `partnerChains` nahradily `partnerGroups` (souvislé skupiny, řetěz vychází ve stejném pořadí jako dřív) a `ringMember` (sjednocování množin, vrací osobu z kruhu).
- `model/partnerRow.ts` (nový): pořadí partnerů v řadě podle R2a.
- `model/layout.ts`: čáry pod kartami v úrovních, vlastní místa pro jejich konce a začátky čar k dětem, poloha kroužků (`Link.rings`). Bez takové čáry se výpočet nemění.
- `ui/linkPath.ts`: obloučky (AC15) pro všechny čáry stromu.
- Změna data sňatku strom znovu rozvrhne, jen když má někdo tři a více partnerů.
- Texty o dvou partnerech zrušeny. „Novou osobu jako rodiče přidat nelze“ zůstalo pro formulář otevřený u osoby se všemi rodiči; z detailu se tam dnes dostat nedá.
- AC11: `model/fixtures/layoutBefore011.json` je rozvržení ukázky a osmi smyšlených rodin spočítané kódem z `main`. Ukázka ani `examples/004/ok-mala-rodina.json` nemají žádné křížení, takže se ani nakreslením nezmění.
- `examples/004/chyba-tri-partneri.json` je přesunutý do `examples/011/ok-tri-partneri.json` a doplněný o data a děti.

**Omezení**
- Děti vzdálené dvojice vedou z čáry pod partnerem s menším počtem partnerství, ne ze středu čáry.
- U dvou osob se třemi a více partnery drží pořadí podle data ta prostřední (nejvíce partnerů, při shodě první v datech); u partnera, který ji má jako souseda, stojí všichni ostatní partneři směrem ven.
- Křížení čar téhož partnerství oblouček nemá.
- Od zhruba 30 čar u jedné karty by si byly konce blíž než 4 body; 10 partnerů je ověřeno.

**Jak ručně vyzkoušet:** testovací scénáře výše. V `ok-dva-s-tremi-partnery.json` je uprostřed Adam; vlevo od něj stojí Berta se svými partnery a Ema (jeho třetí sňatek) je na levém kraji řady. Pořadí podle data v tomto souboru vychází u obou.

## Recenze
**1. kolo (developer-a, 2026-12-30): PŘEPRACOVAT** – jedna blokující výhrada (dokumentace), kód samotný blokující vadu nemá. Lint, typecheck, testy (803) a build prošly.

**Blokující**
1. `docs/ai/backlog.md:28` (AC14): odstavec „Omezení MVP“ dál tvrdí, že aplikace neumí zobrazit tři a více partnerů a že takovou úpravu i soubor musí odmítnout. AC14 ho výslovně jmenuje. Návrh: ponechat jen kruh partnerů, stejnou dvojici dvakrát a partnera potomkem druhého (i přes další partnerství) a doplnit, že počet partnerů od story 011 omezen není.

**Drobnosti** (doporučené, neblokují)

2. `src/ui/PersonForm.tsx:82`, `src/ui/LinkFields.tsx:37`, `src/ui/strings.ts:54`: `newAllowed` je při otevření z detailu vždy `true`, takže `newUnavailable`, tato vlastnost a výchozí `source = 'existing'` jsou mrtvý kód. Návrh: odstranit i s testem v `story015.test.tsx`.
3. `src/ui/App.tsx:269`: rozhodnutí „rozvrhnout znovu po změně data“ v `marry` nemá test (testují se jen části). Návrh: přesunout do funkce v `ui/treeState.ts` (např. `marryInTree`) a otestovat i selhání rozvržení.
4. `src/model/rules.ts:18`: `partnersOf` je nově exportovaná, ale mimo soubor se nepoužívá.
5. `src/ui/strings.ts:1`: po odstranění konstanty zůstal na začátku souboru prázdný řádek.

**Posouzené odchylky** (přijaty)
- Čáry k dětem vzdálené dvojice od partnera s menším počtem partnerství: stále vedou z čáry svého partnerství (AC7).
- Uprostřed řady osoba s nejvíce partnery: odpovídá výjimce v „Pravidlech zobrazení“. Výjimka se ale týká i druhé osoby se třemi a více partnery, která s prostřední partnerem není (jen partner, přes kterého je připojena, může být mimo pořadí); bez křížení čar mezi partnery to jinak nejde a `architecture.md` to popisuje.
- Křížení čar téhož partnerství bez obloučku: AC15 mluví o čarách, které spolu nesouvisí, takže mu to neodporuje.
- Cena `linkPaths` a výpočtů v `layout.ts` je u 1000 osob zanedbatelná proti ELK; hloubka rekurze v `partnerRow` a `ringMember` je omezená počtem osob.
- `marry`: čtení dat, rozvržení i zápis běží pod společným zámkem, při selhání rozvržení se nic nezmění a formulář ukáže důvod, změna se značí jako neuložená.

**2. kolo (developer-a, 2026-12-30): SCHVÁLENO** – ověřeny změny od `abd3ee2`; nálezy 1–5 jsou vyřízené. Lint, typecheck, testy (804) a build prošly.

- Nález 1: „Omezení MVP“ v `backlog.md` už tři a více partnerů nezakazuje.
- Nálezy 2, 4 a 5: mrtvý kód, export a prázdný řádek odstraněny.
- Nález 3: `marryInTree` je v `ui/treeState.ts` s testy včetně selhání rozvržení.
- `ui/story017.test.tsx` s `vi.mock('react')`: přijato. Test je dál potřeba (AC1 story 017: v režimu „Osoba ze stromu“ pole není). Statické vykreslení režim nepřepne a bez mocku by byla nutná úprava produkčního kódu jen kvůli testu. Mock platí jen v tomto souboru, mimo jeden test hodnoty nemění, a když přestane zabírat, test selže na `name="person"`.

## Výsledek testování
**Verdikt: PROŠLO** (tester, 2026-12-30)

- `npm run lint`, `typecheck`, `test` (813 testů v 61 souborech) a `build` prošly. Před doplněním testů 804.
- Doplněné testy: `src/ui/story011.acceptance.test.tsx` (9 testů: AC1, AC2, AC3, AC4, AC12).
- Prohlížeč: Edge bez okna řízený přes DevTools protokol, `npm run preview` (vlastní server na portu 4183). Scénáře 1–9 prošly. V konzoli jen ladicí zpráva Edge o poli hesla mimo formulář; jediné síťové požadavky byly načtení stránky, skriptu a stylu.
- AC11 a AC15 navíc ověřeny jednorázovým skriptem (v repozitáři není): 600 náhodných rodin bez tří partnerů má rozvržení totožné s kódem z `main`; ve 404 náhodných a zkušebních rodinách má všech 176 křížení nesouvisejících čar oblouček a žádná čára se nedotýká cizí.

| AC | Verdikt | Důkaz |
|---|---|---|
| AC1 | SPLNĚNO | Scénáře 2 a 4: třetí (nová) a čtvrtý (ze stromu) partner Karla bez hlášky, fokus zpět na „Přidat partnera“. Testy `addRelative`, `story011` (čtvrtý a pátý ze stromu). |
| AC2 | SPLNĚNO | Scénář 5: Anna se dvěma partnery dostala přes dítě třetího. Testy `addRelative`, `story015`, `story011` (existující osoba). |
| AC3 | SPLNĚNO | Scénář 7: šifrovaně i nešifrovaně uloženo a po obnovení stránky otevřeno, stejné karty i čáry. Špatné heslo i upravený soubor odmítnuty, strom se nezměnil, zašifrovaný soubor neobsahuje jména. Testy `story011`, `layout.partners`. |
| AC4 | SPLNĚNO | Scénář 9: kruh, potomek partnera a už existující dvojice vysvětleny, strom beze změny; tři soubory `chyba-*` odmítnuty s hláškou a jménem. Testy `rules`, `linkRelative`, `story011`. |
| AC5 | SPLNĚNO | `layout.partners` (3, 4, 10). Snímky `ok-tri-partneri` a `ok-deset-partneru` (i zvětšený): každou čáru lze sledovat od karty ke kartě. |
| AC6 | SPLNĚNO | `layout.partners` (střídání, bez data na konec). V prohlížeči změna data sňatku na 1930 strom přerozvrhla a partnerku posunula vedle osoby; fokus zůstal na „Upravit sňatek“. |
| AC7 | SPLNĚNO | `layout.partners`; scénář 3 a `ok-tri-partneri`: adoptované dítě přerušovaně od své čáry, dítě bez druhého rodiče od karty. |
| AC8 | SPLNĚNO | `layout.partners`: 150 náhodných rodin a zkušební soubory. |
| AC9 | SPLNĚNO | `TreeDrawing.test`; snímky: kroužky leží na své čáře. U deseti partnerů jsou čtyři dvojice kroužků těsně nad sebou, přiřadit je k čáře lze. |
| AC10 | SPLNĚNO | `ok-dva-s-tremi-partnery` v prohlížeči (13 osob, 14 čar, 7 dvojic kroužků); `layout.partners` (partneři partnerů). |
| AC11 | SPLNĚNO | `layout.partners` proti referenci, vlastní porovnání s `main` (viz výše). Scénář 6: po zrušení přidaného partnerství žádná čára pod řadou, po smazání přidaných osob ukázka totožná s původní. |
| AC12 | SPLNĚNO | `story011`, `addRelative.test`; v prohlížeči „S kým“ nabízí všechny tři partnerky a děti jsou po skupinách. |
| AC13 | SPLNĚNO | `package.json` beze změny závislostí; `layout.ts` dává ELK pořadová id a rozměry; lint, typecheck, test a build prošly. |
| AC14 | SPLNĚNO | Přečten rozdíl `docs/ai/` proti `main`: všechny čtyři dokumenty odpovídají. Stav 011 v backlogu upraví orchestrátor. |
| AC15 | SPLNĚNO | `linkPath.test`, vlastní kontrola křížení (viz výše), snímky. |

**Poznámky (neblokují)**
1. „Implementační poznámky“ tvrdí, že v `ok-dva-s-tremi-partnery.json` stojí Ema vpravo na konci řady. Ve skutečnosti stojí vlevo na kraji (Ema, Filip, Cyril, Berta, Adam, Dana, Gustav, Hana) a pořadí podle data v tomto souboru drží u Adama i u Berty.
2. Dítě nově přidané partnerky se v ukázce může zobrazit daleko od rodičů s dlouhou přerušovanou čárou (ve scénáři 3 asi o 1000 bodů vlevo). Kritéria to neporušuje.

## Návod pro uživatelský test
Spuštění: `npm run build`, `npm run preview`, otevřít `http://localhost:4173/`. Když na portu už běží starší preview, stačí obnovit stránku (Ctrl+F5).

1. Ukázka po načtení vypadá jako dřív.
2. Karel Vzorný → „Přidat partnera“, datum sňatku 1960. Nová partnerka je dál od Karla a vede k ní čára pod kartami s kroužky.
3. Přidejte mu dvě děti (s novou partnerkou adoptované, s Marií) a zkontrolujte, odkud vedou čáry.
4. U nové partnerky změňte sňatek na 1930: přesune se hned vedle Karla.
5. Uložte, obnovte stránku, otevřete soubor: strom je stejný.
6. Otevřete tři soubory z `examples/011/`. Posuďte hlavně čitelnost u `ok-deset-partneru.json` (mnoho rovnoběžných čar, kroužky těsně nad sebou) a `ok-dva-s-tremi-partnery.json`.
7. Soubory `chyba-kruh-partneru`, `chyba-dvojice-dvakrat` a `chyba-partner-potomek` z `examples/004/` se dál odmítnou.

Pořadí partnerů: první sňatek vlevo vedle osoby, druhý vpravo, třetí dál vlevo, čtvrtý dál vpravo. Když mají tři a více partnerů dva lidé, kteří patří k sobě, nemusí pořadí vyjít u obou (ve zkušebním souboru vychází u obou).

## Rozhodnutí uživatele
(schváleno / vráceno + připomínky, datum)
