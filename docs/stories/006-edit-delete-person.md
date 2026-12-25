# Story 006 – Úprava a smazání osoby, přidání rodiče, partnera a dítěte

**Stav:** hotovo
**Větev:** `story/006-edit-delete-person`
**Implementátor / recenzent:** developer-b / developer-a

## Příběh
Jako uživatel chci opravit a smazat osobu a z jejího detailu jí přidat rodiče, partnera nebo dítě, abych mohl sestavit rodinu i s vazbami a napravit překlepy a omyly bez ruční úpravy souboru.

## Rozsah
V přískoku:
- v detailu osoby tlačítka „Upravit“, „Smazat“, „Přidat rodiče“, „Přidat partnera“ a „Přidat dítě“ (u ukázkového, otevřeného i nového stromu),
- úprava všech údajů, které má formulář z 005,
- smazání osoby včetně jejích vazeb,
- přidání **nové** osoby jako rodiče, partnera nebo dítěte, po jedné; typ biologický / adoptivní, datum sňatku,
- zákaz vztahů, které aplikace neumí zobrazit, s vysvětlením,
- drobnosti z backlogu: soubor uložený aplikací jde vždy otevřít; soubor s dvakrát zapsanou položkou se odmítne; pole formuláře mají `id` a `name`.

**Není v přískoku:**
- propojení už existujících osob, zrušení jednotlivé vazby, úprava data sňatku a typu dítěte (story 014),
- přidání sourozence, přidání obou rodičů najednou, přidání více dětí jedním formulářem,
- vrácení smazání, úpravy nebo přidání, smazání více osob najednou, ověřování správnosti data (i sňatku), zrychlení rozvržení (012), šifrování (007),
- zobrazení složitých partnerských vztahů (011).

Do story 014 lze chybnou vazbu, typ dítěte nebo datum sňatku opravit jen smazáním přidané osoby a jejím novým přidáním.

Na přání uživatele (K4) jsou v jedné story dva celky. Doporučené pořadí commitů: model a soubory, úprava, smazání, přidání příbuzných.

## Pravidla chování
Značky „(K…)“ odkazují na rozhodnutí uživatele na konci story.

**Úprava**
- „Upravit“ otevře stejný formulář jako „Přidat osobu“, předvyplněný údaji osoby, s nadpisem `Upravit osobu` a tlačítky „Uložit změny“ a „Zrušit“.
- Uložená data se ve formuláři ukazují česky (K3): `1915-04-02` jako `2. 4. 1915`, `1921-05` jako `5/1921`, `about 1890` jako `asi 1890`. Jiný text doslova.
- Pole, které uživatel nezměnil, zůstane přesně tak, jak bylo (i text ze souboru, který by formulář jinak ořízl nebo převedl). Změněná pole se zpracují jako při přidání (005).
- Vymazané pole se z osoby odstraní.
- Jméno nebo příjmení (K2): osoba, která některé měla, ho musí mít i po úpravě. Osobu bez jména (ze souboru) lze upravit i beze jména.
- Potvrzení beze změny formulář jen zavře a neoznačí práci jako neuloženou.
- Po úpravě zůstane detail téže osoby otevřený s novými údaji, karta se změní, strom se nepohne a přiblížení zůstane. Vazby se nemění.
- „Zrušit“ a Esc po změně se zeptají `Zahodit rozepsané úpravy?`; beze změny zavřou hned.

**Smazání**
- „Smazat“ se vždy zeptá (standardní okno prohlížeče). Dotaz jmenuje osobu a říká, že se odstraní i její vazby a že smazání nejde vrátit.
- Po potvrzení (K1):
  - osoba zmizí ze stromu i ze souboru, ostatní osoby zůstanou,
  - zmizí jako dítě ze všech partnerství,
  - partnerství, ve kterém byla partnerem a které má děti a druhého partnera, zůstane druhému partnerovi jako rodiči; datum sňatku se odstraní,
  - partnerství, ve kterém nezbyl žádný partner, zanikne; jeho děti zůstanou bez těchto rodičů a přestanou být vedené jako sourozenci,
  - partnerství, kterému po smazání zbyl jeden partner a žádné dítě, zanikne,
  - partnerství, kterých se smazaná osoba netýká, se nemění.
- Detail se zavře, strom se překreslí. Ručně nastavené měřítko zůstane a na ploše je vidět aspoň jedna karta.
- Poslední osobu smazat nejde (soubor vyžaduje aspoň jednu). Aplikace to řekne a poradí „Nový rodokmen“.

**Přidání příbuzného – společné**
- Tlačítko v detailu otevře formulář osoby jako v 005 (stejná pole, prázdná; jméno nebo příjmení povinné). Nadpis říká, komu se přidává, např. `Přidat dítě k osobě Radka Zkušební`. Volby vztahu jsou nahoře.
- „Zrušit“ a Esc fungují jako v 005; za vyplněný se považuje formulář s údajem osoby nebo datem sňatku.
- Vždy vznikne nová osoba. Po potvrzení se strom překreslí, zůstane otevřený detail **původní** osoby (K8), v němž je nový příbuzný uvedený, a karta původní osoby je celá vidět vedle panelu (novou kartu si uživatel najde sám); ručně nastavené měřítko zůstane (jako v 005).
- Ostatní osoby, jejich údaje a dosavadní vazby se nemění (jedinou výjimkou je doplnění druhého rodiče, viz níže).
- Platí limity z 005 (1000 osob, 5 MB).

**Přidat rodiče**
- Volba typu: „biologický“ (předvolený, pokud jde) nebo „adoptivní“.
- Osoba nemá rodiče zvoleného typu: nová osoba se stane jediným rodičem toho typu. Druhého přidá uživatel dalším „Přidat rodiče“.
- Osoba má jednoho rodiče zvoleného typu: nová osoba je druhý rodič a partner prvního. Formulář jmenuje prvního rodiče a nabídne nepovinné datum sňatku. Má-li toto partnerství datum sňatku už ze souboru, pole se nenabízí a datum zůstane.
- (K6) Druhý rodič se tím stane rodičem **všech** dětí tohoto partnerství. Má-li jich víc, formulář je před potvrzením vyjmenuje.
- Typ nelze zvolit (volba je nedostupná a u ní je důvod), pokud:
  - osoba už má dva rodiče toho typu,
  - jediný rodič toho typu už má dva partnery (druhý rodič by byl třetí partner; důvod ho jmenuje).
- Nelze-li zvolit ani jeden typ, je nedostupné celé tlačítko „Přidat rodiče“ a u něj jsou důvody.

**Přidat partnera**
- Vznikne nové partnerství obou osob, bez dětí, s nepovinným datem sňatku.
- (K7) Děti, které má osoba bez druhého rodiče, se novému partnerovi nepřiřadí. Má-li takové děti, formulář to řekne a poradí „Přidat rodiče“ v detailu dítěte.
- Osoba, která už má dva partnery, má tlačítko nedostupné s vysvětlením `Aplikace neumí zobrazit tři a více partnerů jedné osoby.` Za partnera se počítá i druhý rodič společného dítěte.

**Přidat dítě**
- Volba „S kým“: každé partnerství osoby (jménem partnera) a „druhý rodič neuveden“. Má-li osoba víc partnerství bez druhého rodiče (jen ze souboru), použije se první.
- Předvolba: s jedním partnerem je předvolený on; bez partnera „druhý rodič neuveden“ (volbu pak netřeba ukazovat jako výběr, stačí text); se dvěma partnery nic a bez výběru nejde potvrdit (formulář to řekne).
- Volba typu: „biologické“ (předvolené) nebo „adoptované“; platí vůči oběma rodičům partnerství.
- (K5) Typ „nevlastní“ (step) se nenabízí. Nevlastní vztah vzniká tak, že dítě patří jen jednomu z partnerů.
- Přidat dítě lze vždy (kromě limitů).

**Datum sňatku**
- Zadává se a převádí jako data osoby (`2. 4. 1915`, `5/1921`, `1921`, `asi 1890`; jiný text doslova), ukáže se v detailu obou partnerů jako `sňatek …`. Prázdné se neukládá.

**Nepodporované vztahy**
- Nedostupné tlačítko nebo volba zůstává vidět, dá se na ni dostat klávesnicí, nic nespustí a důvod je vedle ní jako text (ne jen bublina po najetí myší).
- Kruh partnerů, stejnou dvojici dvakrát, cyklus předků ani partnery z generací potomek a předek přidáním nové osoby vytvořit nejde; zvláštní hlášení proto nemají. Výsledek každého přidání přesto musí projít stejnou kontrolou jako otevíraný soubor.

**Společné**
- Úprava, smazání i přidání nastaví `Neuložené změny` a platí pro ně ochrana z 005.
- U ukázkového stromu je po úpravě nebo smazání nad stromem `Upravená ukázková data` (i po uložení). Samotné přidávání dál ukazuje text z 005.
- Dokud se strom připravuje, nelze spustit další úpravu, smazání, přidání ani akci z lišty.

**Soubory**
- Uložený soubor je odsazený jako dosud. Jen kdyby tím přesáhl 5 MB, uloží se bez odsazení. Limit při přidání a úpravě se měří na tom, co by se skutečně uložilo.
- Soubor, ve kterém je v jednom objektu stejná položka dvakrát, se odmítne hlášením, které položku jmenuje (stejný princip jako u neznámé položky ve 004: nic se potichu neztratí).

## Akceptační kritéria

**Úprava**
- AC1: Detail každé osoby má tlačítko „Upravit“; otevřený formulář obsahuje všechny její údaje, data v českém zápisu podle pravidel výše.
- AC2: Po „Uložit změny“ ukazují detail i karta nové hodnoty; vazby osoby a údaje ostatních osob se nezmění a karty ani pohled se nepohnou.
- AC3: Vymazané pole se v detailu nezobrazí a v uloženém souboru není.
- AC4: Otevřít „Upravit“ a potvrdit beze změny (nebo změnit jen poznámku) nezmění v uloženém souboru žádné jiné pole; potvrzení beze změny neukáže `Neuložené změny`.
- AC5: Úprava, po níž by osobě, která měla jméno nebo příjmení, nezbylo ani jedno, se neprovede a formulář řekne proč. Osobě bez jména lze doplnit povolání.
- AC6: „Zrušit“ i Esc po změně se zeptají; odmítnutí ponechá rozepsané hodnoty, souhlas nezmění nic. Beze změny se formulář zavře bez dotazu.
- AC7: Úprava, po níž by uložený soubor přesáhl 5 MB, se neprovede; formulář zůstane vyplněný s vysvětlením.

**Smazání**
- AC8: „Smazat“ se zeptá a jmenuje osobu; odmítnutí nic nezmění.
- AC9: Po potvrzení zmizí právě tato jedna karta, detail se zavře a žádná jiná osoba neodkazuje na smazanou (v detailech příbuzných ani v uloženém souboru).
- AC10: V `ok-mala-rodina.json` po smazání Bedřicha zůstanou Květě tři děti a sňatek 1974 není nikde uveden.
- AC11: V témže souboru po smazání Radky zůstane Matyáš ve stromu bez rodičů; po smazání Květy a potom Bedřicha zůstanou jejich tři děti bez rodičů a bez sourozenců; po smazání osoby `Neznámé jméno` nezůstane u `<b>Zkouška</b>` žádné partnerství.
- AC12: Jedinou osobu nelze smazat; aplikace to srozumitelně vysvětlí a nic se nezmění.
- AC13: Po smazání zůstane ručně nastavené měřítko a na ploše je vidět aspoň jedna karta.

**Přidání příbuzných – společné**
- AC14: Detail každé osoby má tlačítka „Přidat rodiče“, „Přidat partnera“ a „Přidat dítě“; formulář v nadpisu jmenuje osobu, ke které se přidává, a bez jména i příjmení nové osoby nic nepřidá.
- AC15: Po potvrzení přibude právě jedna karta, spojená čarou podle vztahu, zůstane otevřený detail původní osoby s novým příbuzným v seznamu a její karta je celá vidět mimo panel; ručně nastavené měřítko se nezmění. Ostatní osoby a vazby se nezmění (kromě AC17).
- AC16: „Zrušit“ i Esc u vyplněného formuláře se zeptají a odmítnutí zahození nic neztratí; dvojí rychlé potvrzení přidá jen jednu osobu; přidání přes 1000 osob nebo 5 MB se neprovede a formulář řekne proč.

**Rodič**
- AC17: Osobě bez rodičů lze přidat rodiče a potom druhého; po druhém jsou v detailu dítěte oba v jedné skupině, navzájem jsou partneři a zadané datum sňatku je vidět.
- AC18: Přidání druhého rodiče do partnerství s více dětmi děti předem vyjmenuje a po potvrzení mají oba rodiče všechny (K6).
- AC19: Osobě s biologickými rodiči lze přidat adoptivního a naopak; adoptivní vazba je čárkovaná a v detailu označená `adoptivní`.
- AC20: Typ rodiče, který už osoba má dvakrát, nebo jehož jediný rodič má dva partnery, nelze zvolit a je u něj důvod; nelze-li žádný typ, je nedostupné celé tlačítko.

**Partner**
- AC21: Osobě bez partnera i s jedním partnerem lze přidat partnera, s datem sňatku i bez něj; datum se převede podle pravidel a ukáže v detailu obou.
- AC22: Osoba se dvěma partnery má „Přidat partnera“ nedostupné s vysvětlením a kliknutí ani klávesa nic neudělá.
- AC23: Partner přidaný osobě s dítětem bez druhého rodiče se rodičem dítěte nestane a formulář to předem řekne (K7).

**Dítě**
- AC24: Osobě bez partnera přidané dítě má jen ji a `Druhý rodič neuveden`; druhé takové dítě je jeho vlastní sourozenec (ne polorodý).
- AC25: Osobě s jedním partnerem je partner předvolený; dítě s ním mají v detailu oba, volba „druhý rodič neuveden“ dá dítě jen jí.
- AC26: Osobě se dvěma partnery se bez výběru nic nepřidá; dítě dostane právě zvolený partner a vůči dětem druhého je polorodý sourozenec.
- AC27: Biologické i adoptované dítě jde přidat s partnerem i bez; adoptované má čárkovanou čáru a poznámku `adopce`. Volba „nevlastní“ není (K5).

**Neuložené změny a uložení**
- AC28: Po úpravě, smazání i přidání příbuzného se ukáže `Neuložené změny` a fungují dotazy a varování z 005; „Uložit soubor“ příznak zruší.
- AC29: Uložený soubor po úpravách, smazáních a přidáních jde otevřít a ukáže stejné osoby, údaje, vazby, typy dětí a data sňatků; `version` zůstává 1.
- AC30: Po úpravě nebo smazání v ukázkových datech je nad stromem `Upravená ukázková data`.

**Drobnosti z backlogu**
- AC31: Platný soubor pod 5 MB zapsaný bez odsazení, jehož odsazená podoba by limit přesáhla, lze otevřít, uložit a uložený soubor znovu otevřít.
- AC32: Soubor s dvakrát zapsanou položkou v jednom objektu je odmítnut hlášením se jménem položky; strom zůstane. Stejné názvy v různých objektech a stejný text uvnitř hodnot nevadí.
- AC33: V Edge při otevřeném formuláři (přidání, příbuzný i úprava) panel „Problémy“ nehlásí pole bez `id` nebo `name`; doplňování a kontrola pravopisu zůstávají vypnuté.

**Bezpečnost a kvalita**
- AC34: Texty (i se špičatými závorkami) se ve formuláři, nadpisu, volbách vztahu, důvodech zákazu, dotazu na smazání, detailu i na kartě zobrazují jen doslova.
- AC35: Všechny nové akce lze ovládat jen klávesnicí; po zavření formuláře bez potvrzení je fokus na tlačítku, které ho otevřelo, po úpravě na „Upravit“, po přidání na tlačítku, které formulář otevřelo (v detailu původní osoby), po smazání na ploše stromu.
- AC36: Na buildu z `preview` není chyba ani porušení CSP, neodejde požadavek mimo `localhost:4173`, `localStorage` a `sessionStorage` zůstanou prázdné.
- AC37: `npm run lint`, `typecheck`, `test` a `build` projdou; nepřibyla závislost.
- AC38: `architecture.md`, `data-model.md`, `decisions.md` a `backlog.md` odpovídají stavu.

## Testovací scénáře

### Pro testera
1. **Model, úprava** (AC3–AC5, AC7): nezměněná pole zůstanou bajt po bajtu (mezery na okrajích, `2.4.1915` zapsané v souboru, zalomení řádku v povolání, `about 1890-05`); převod dat tam a zpět pro všechny tvary; vstupní data se nemění.
2. **Model, smazání** (AC9–AC11): dvojice s dětmi a bez nich, rodič bez partnera, dítě biologické i adoptované zároveň, osoba se dvěma partnery, prostřední a krajní člen řetězu partnerů, poslední osoba. Každý výsledek projde `parseFamily` a `layoutTree`.
3. **Model, příbuzní** (AC17–AC27): všechny kombinace

   | Akce | Výchozí stav osoby | Očekávání |
   |---|---|---|
   | rodič biol./adopt. | bez rodičů daného typu | nové partnerství s jedním rodičem |
   | rodič biol./adopt. | jeden rodič typu, ten má 0 nebo 1 partnera | doplní se do téhož partnerství |
   | rodič biol./adopt. | jeden rodič typu se dvěma partnery | zakázáno |
   | rodič biol./adopt. | dva rodiče typu | zakázáno |
   | partner | 0 nebo 1 partner (i jen rodič dítěte) | nové partnerství bez dětí |
   | partner | 2 partneři | zakázáno |
   | dítě biol./adopt. | bez partnera, bez / s partnerstvím o jednom rodiči | nové / stávající partnerství |
   | dítě biol./adopt. | 1 partner; 2 partneři (každý zvlášť); vždy i bez druhého rodiče | správné partnerství |

   Datum sňatku ve všech tvarech i prázdné; partnerství s datem sňatku a jedním rodičem ze souboru; dvě partnerství bez druhého rodiče. Každý povolený výsledek projde `parseFamily` a `layoutTree`, zakázaný nezmění data. U prostředního i krajního člena řetězu partnerů zkontrolovat, že se karty nepřekrývají.
4. **Soubory** (AC31, AC32): vygenerovaný úsporný soubor těsně pod 5 MB; duplicitní klíč v kořeni, v osobě, v `birth`, v partnerství a v dítěti; duplicitní klíč zapsaný přes `\u` sekvenci.
5. **Prohlížeč:** scénáře pro uživatele, navíc klávesnice a fokus, dvojklik na „Smazat“, „Uložit změny“ a „Přidat“, smazání právě přidané osoby, konzole, síť, úložiště, panel „Problémy“.
6. **Velký strom:** smazání a přidání příbuzného v ukázce (přibližně 100 osob) a ve stromu s 200 osobami; změřit dobu překreslení.
7. **Regrese** stories 002–005.

### Pro uživatele
Spuštění (PowerShell):

```powershell
cd c:\Users\lukas\github-local\family-tree
npm ci
npm run build
npm run preview
```

V anonymním okně otevřete `http://localhost:4173/`, pak „Otevřít soubor“ → `examples\004\ok-mala-rodina.json`. Zadávejte jen smyšlené údaje.

1. **Oprava údajů** (AC1, AC2): u Bedřicha „Upravit“ → datum je `5. 3. 1950`. Změňte jméno a povolání → karta i detail se změní, strom se nepohne, `Neuložené změny`.
2. **Vymazání a zrušení** (AC3, AC6): „Upravit“ → smažte povolání → povolání z detailu zmizí. Znovu „Upravit“, něco přepište, Esc → dotaz.
3. **Bez jména** (AC5): u Květy vymažte jméno i příjmení → vysvětlení. U osoby `Neznámé jméno` doplňte povolání → projde.
4. **Dítě bez partnera a druhý rodič** (AC17, AC18, AC24): u Radky „Přidat dítě“ `Ema` → má jen Radku. U Matyáše „Přidat rodiče“ → formulář jmenuje Matyáše i Emu; přidejte `Otec` se sňatkem `5/2001` → obě děti mají oba rodiče a Radka má partnera se sňatkem.
5. **Partner a dítě s ním** (AC21, AC22, AC25, AC26): u Bedřicha „Přidat partnera“ `Dana` → „Přidat partnera“ je u něj nedostupné s vysvětlením. „Přidat dítě“ → bez výběru nejde; vyberte Danu, `Filip` → Radka je u něj polorodý sourozenec.
6. **Partner k samoživiteli** (AC23): u osoby `Samota` „Přidat dítě“ `Gita`, potom u `Samota` „Přidat partnera“ `Hugo` → Hugo není rodič Gity.
7. **Rodiče biologičtí a adoptivní** (AC19, AC20, AC27): u Nely (má adoptivní rodiče) jde přidat jen biologický; přidejte dva → „Přidat rodiče“ je nedostupné s důvodem. U Květy „Přidat dítě“, typ adoptované → čárkovaná čára.
8. **Smazání rodiče z dvojice** (AC8–AC10): „Smazat“ u Bedřicha → nejdřív odmítnout (nic se nestane), pak potvrdit → Květě zůstanou všechny děti (Radka, `<b>Zkouška</b>`, Nela a dítě z kroku 7), sňatek 1974 zmizí a Dana zůstane s Filipem.
9. **Smazání samoživitele a rodiče** (AC9, AC11): smažte Radku → Matyáš a Ema zůstanou s otcem `Otec`.
10. **Uložení** (AC28, AC29): „Uložit soubor“, stažený soubor otevřete → stejný stav.
11. **Nový strom** (AC12, AC14): „Nový rodokmen“ → jedna osoba → „Smazat“ → vysvětlení. Potom jí přidejte rodiče, partnera a dítě.
12. **Ukázka** (AC13, AC15, AC30): po F5 přibližte na někoho a přidejte dítě, pak někoho smažte → měřítko zůstane, nad stromem `Upravená ukázková data`.

## Technický návrh (stručně)
- `src/model/` (čisté funkce s testy): `updatePerson` (porovná hodnoty formuláře s předvyplněnými, mění jen rozdíly, kontroluje limit), `deletePerson` (úklid partnerství), `addRelative` (využije vytvoření osoby z `addPerson`, výsledek ověří `checkRelations`), funkce „které vztahy lze přidat a proč ne“, převod uloženého data do českého zápisu.
- `src/model/serialize.ts`: náhradní zápis bez odsazení a bez koncového řádku nad `MAX_BYTES`.
- `src/io/readFile.ts`: kontrola duplicitních klíčů po úspěšném `JSON.parse` (vlastní krátký průchod textem, bez závislosti); nový kód chyby a text v `errorMessage.ts`.
- `src/ui/`: `PersonForm` s režimy úpravy a příbuzného, tlačítka v `PersonPanel`, přechody v `shown.ts`, texty v `strings.ts`.
- Datový model ani `version` se nemění.

**Rizika**
- Detail nebo `added` ukazující na smazanou osobu shodí vykreslení (`PersonPanel` hledá osobu s `!`); výběr se musí zrušit ve stejném překreslení.
- Smazání a přidání příbuzného přepočítávají rozvržení: karty se mohou výrazně přeskládat, u 200 osob to trvá několik sekund (012).
- Vazby z formuláře jsou nové: rozvržení se s některými tvary (dvě rodičovské skupiny, řetěz partnerů s dětmi) zatím zkoušelo málo.
- Kontrola duplicitních klíčů nesmí výrazně zpomalit otevření 5 MB souboru.
- Story je po spojení větší než obvyklý přískok; recenze a uživatelský test budou delší.

## Bezpečnostní poznámky
- Údaje zůstávají jen v paměti, nic se neloguje ani neukládá mimo tlačítko „Uložit soubor“.
- Jména v nadpisech, volbách, důvodech zákazu a v `window.confirm` jsou prostý text.
- Smazané údaje zmizí z dalšího uloženého souboru, dříve stažené soubory je dál obsahují.
- Pole formuláře: `autocomplete="off"` a `spellcheck={false}` i po doplnění `name`.

## Body k rozhodnutí
Žádné otevřené; K1–K8 jsou rozhodnuté (viz „Rozhodnutí uživatele“).

## Implementační poznámky
**Co a kde**
- `model/updatePerson.ts`, `model/deletePerson.ts`, `model/addRelative.ts` (čisté funkce s testy), `model/serialize.ts` (zápis bez odsazení nad 5 MB), `io/duplicateKey.ts`.
- `ui/PersonForm.tsx` (režimy přidání, úprava, příbuzný), `ui/RelationFields.tsx` (volby vztahu), `ui/PersonPanel.tsx` (tlačítka a důvody), `ui/shown.ts`, `ui/TreeView.tsx` (pohled a fokus po změně).

**Proč takto**
- Úprava porovnává pole s předvyplněnými hodnotami, takže nedotčený text ze souboru zůstane beze změny.
- Úprava nepřepočítává rozvržení (nezávisí na údajích osob).
- Po přidání příbuzného se nemění výběr, jen se udrží karta v pohledu; proto fokus zůstane na tlačítku (K8).

**Na co se podívat**
- Po smazání může mít osoba dvě partnerství bez druhého rodiče (své a to, které zbylo po smazaném); děti z nich jsou navzájem polorodé. „Přidat dítě“ bez druhého rodiče použije první.
- Ikony ani potvrzení navíc nepřibyly: jedinou osobu vysvětlí okno prohlížeče po kliknutí na „Smazat“.
- Dotaz na smazání zkrátí jméno na 80 znaků.

**Oprava po testování (závada 1)**
- „Uložit soubor“ je během přípravy stromu nedostupné (`aria-disabled` jako ostatní tlačítka lišty) a `save` navíc jde přes synchronní zámek `oneAtATime`, takže neuloží stará data ani před překreslením.
- Přidání a úprava tím byly chráněné už dřív (modální formulář lištu zakryje), teď je kryje i zámek.
- Ručně: v souboru s 200+ osobami potvrdit „Smazat“ a hned klikat na „Uložit soubor“; dokud se strom připravuje, nic se nestáhne.

**Jak vyzkoušet**: scénáře „Pro uživatele“ výše; všechny osoby v nich jsou v `examples/004/ok-mala-rodina.json`.

## Recenze
**Recenzent:** developer-a, 2026-12-25, `git diff main..HEAD` po commit `fca3efe`.
**Verdikt: SCHVÁLENO** (žádný blokující nález, jen drobnosti).

**Ověřeno**
- `lint`, `typecheck`, `test` (501 testů) a `build` prošly; závislosti se nezměnily.
- Dočasný náhodný test (do repozitáře nepřidán): 7181 kroků přidání a smazání, z toho 270 stavů s více partnerstvími bez druhého rodiče. Každý výsledek prošel `parseFamily`, `checkRelations` a `layoutTree` bez překryvu karet a `relationOptions` se vždy shodla s `addRelative`.
- `findDuplicateKey` na textech 4,5–5,2 MB: 5–813 ms, vždy nejvýše asi dvojnásobek `JSON.parse`, bez pádu i u milionů escape sekvencí.
- Bezpečnost: texty jen přes JSX a `window.confirm`/`alert`, nic se neloguje, neukládá ani neodesílá.
- Úprava textu v `PersonPanel.test.tsx` test neoslabuje: vypouští jen blok tlačítek, který je pro všechny stejný a testuje se zvlášť.
- Odchylky: dvě partnerství bez druhého rodiče po smazání (odpovídá pravidlům smazání, „Přidat dítě“ použije první), `alert` u jediné osoby, zkrácení jména v dotazu i odstranění vyřešených „Drobností“ z backlogu jsou přijatelné.
- Chování v prohlížeči (fokus, měřítko, zavření detailu) recenze posoudila jen z kódu; nemá automatické testy, musí ho ověřit tester (AC8, AC13, AC15, AC35).

**Nálezy**
1. Drobnost, `src/ui/PersonPanel.tsx` (řádek s `actions.busy && <p role="status">`): „Strom se připravuje…“ se v detailu ukáže při jakékoli práci, i při otevírání souboru, a při odesílání formuláře je na stránce dvakrát. Reprodukce: s otevřeným detailem otevřít velký soubor, nebo přidat příbuzného ve velkém stromu. Návrh: ukazovat jen při mazání, nebo ponechat vědomě.
2. Drobnost, tato story, „Přidat dítě“ / „S kým“: věta, že víc partnerství bez druhého rodiče vzniká „jen ze souboru“, neplatí; vznikne i smazáním partnera (viz `data-model.md`). Reprodukce: osoba s vlastním dítětem a s dítětem s partnerem, smazat partnera. Návrh: upřesnit text.
3. Drobnost, `src/model/addRelative.ts` (`partnerCount`) a `src/model/rules.ts` (`partnersOf`): počet partnerů se počítá na dvou místech. Obdobně `src/ui/App.tsx` (`remove`) opakuje pravidlo poslední osoby z `deletePerson`. Bez dopadu na chování.

## Výsledek testování
**Výsledný verdikt: PROŠLO** (2026-12-25). Závada 1 byla opravena v `a7f1d9c`, recenze opravy (kolo 2) SCHVÁLENO, tester ji ověřil jako opravenou. Níže je záznam prvního kola.

**Tester, 2026-12-25, po commit `957f996`. Verdikt: VRÁTIT VÝVOJÁŘI** (jedna závada, ostatní AC splněna).

Prohlížeč: Edge headless ovládaný přes DevTools protokol (skutečné vstupy myši a klávesnice, pokud není uvedeno jinak), build z `preview` na `localhost:4173`.

| AC | Verdikt | Důkaz |
|---|---|---|
| AC1 | SPLNĚNO | Scénář 1: formulář u Bedřicha `5. 3. 1950`, `Vzorov`, `truhlář`; soubor `raw.json`: `1915-04-02` → `2. 4. 1915`, `1921-05` → `5/1921`, `about 1890-05` → `asi 5/1890`, `2.4.1915` doslova. Tlačítko i v ukázce a novém stromu. |
| AC2 | SPLNĚNO | Scénář 1: nové jméno a povolání v detailu i na kartě; polohy všech karet i `transform` stromu shodné před a po. |
| AC3 | SPLNĚNO | Scénář 2: povolání zmizelo z detailu; po vymazání narození a změně úmrtí uložený soubor `birth` neobsahuje. |
| AC4 | SPLNĚNO | `raw.json`: potvrzení beze změny → bez `Neuložené změny`, uložený soubor bajt po bajtu jako vstup; po změně jen poznámky se jinak neliší (i mezery na okrajích a zalomení v povolání). |
| AC5 | SPLNĚNO | Scénář 3: u Květy `Změny nelze uložit: osoba musí mít jméno nebo příjmení.`, fokus na „Jméno“; `Neznámé jméno` přijalo povolání. |
| AC6 | SPLNĚNO | Scénář 2: Esc i „Zrušit“ → `Zahodit rozepsané úpravy?`; odmítnutí nechalo formulář, souhlas nic nezměnil; beze změny bez dotazu. |
| AC7 | SPLNĚNO | Soubor 5 242 780 B (bez odsazení): úprava o 200 znaků → hlášení o 5 MB, pole zůstalo vyplněné, bez `Neuložené změny`. |
| AC8 | SPLNĚNO | Scénář 8: dotaz `Smazat osobu „Bedřich Zkušební“? … Smazání nejde vrátit.`; po odmítnutí stejný stav, fokus na „Smazat“. |
| AC9 | SPLNĚNO | Scénáře 8, 9: ubyla jedna karta, detail se zavřel; v uloženém `ok-mala-rodina.json` žádný odkaz na `p1`/`p3`. Dvojklik na „Smazat“ smazal jednu osobu. Smazání právě přidané osoby funguje. |
| AC10 | SPLNĚNO | Scénář 8: Květa má pod „Druhý rodič neuveden“ všechny děti, `married` v uloženém souboru žádné. |
| AC11 | SPLNĚNO | Prohlížeč: po smazání Radky Matyáš bez rodičů; po Květě a Bedřichovi Radka, `<b>Zkouška</b>`, Nela bez rodičů i sourozenců; po smazání `Neznámé jméno` u `<b>Zkouška</b>` žádné partnerství. Testy. |
| AC12 | SPLNĚNO | Scénář 11: okno `Jedinou osobu nelze smazat, … použijte „Nový rodokmen“.`, nic se nezměnilo. |
| AC13 | SPLNĚNO | Přiblížení 2×: měřítko po smazání stejné, viditelné karty. Plocha odsunutá tak, že nebylo vidět nic (0 karet) → po smazání 4 karty, měřítko 2 beze změny. |
| AC14 | SPLNĚNO | Tlačítka v detailu, nadpisy `Přidat rodiče/partnera/dítě k osobě …`; prázdné potvrzení u všech tří → `vyplňte jméno nebo příjmení`, počet karet beze změny. |
| AC15 | SPLNĚNO | Scénáře 4–7, 12: vždy +1 karta, detail původní osoby s příbuzným, její karta celá vlevo od panelu, i když byla předtím mimo obrazovku; ručně nastavené měřítko beze změny (měřeno `transform`); bez překryvů karet. |
| AC16 | SPLNĚNO | Jen vyplněné datum sňatku + Esc/„Zrušit“ → dotaz, odmítnutí nic neztratí; dvojklik i dvojí Enter přidaly jednu osobu; 1000 osob i 5 MB (všechna tři tlačítka) → hlášení, nic nepřidáno. Po rychlém dvojím Enter se někdy znovu otevře prázdný formulář (druhý Enter stiskne tlačítko s fokusem). |
| AC17 | SPLNĚNO | Scénář 4: `Otec` se sňatkem `5/2001` → u Matyáše i Emy oba v jedné skupině, u Radky `Otec sňatek květen 2001`. |
| AC18 | SPLNĚNO | Scénář 4: formulář vyjmenoval `Matyáš Zkušební`, `Ema`; po potvrzení je mají oba rodiče. |
| AC19 | SPLNĚNO | Nele přidáni biologičtí, Radce adoptivní; v detailu skupina `adoptivní`, čáry `.link-adopted`. |
| AC20 | SPLNĚNO | Dva rodiče → volba nedostupná s důvodem; rodič se dvěma partnery → důvod ho jmenuje; oba typy → „Přidat rodiče“ `aria-disabled`, dosažitelné Tabem, Enter, mezerník ani klik nic neudělají; na nedostupnou volbu se dá dojít šipkou a nezvolí se. |
| AC21 | SPLNĚNO | Partner bez data (Dana k Bedřichovi, který už jednoho měl) i s datem `1.2.1999` → `sňatek 1. 2. 1999`. |
| AC22 | SPLNĚNO | Scénář 5: `Aplikace neumí zobrazit tři a více partnerů jedné osoby.`; dvojklik, Enter, mezerník nic neudělaly. |
| AC23 | SPLNĚNO | Scénář 6: formulář `Děti bez druhého rodiče (Gita) se novému partnerovi nepřiřadí…`; Gita má jen Samotu. |
| AC24 | SPLNĚNO | Scénář 4: `Druhý rodič neuveden`; Ema a Matyáš sourozenci bez poznámky „polorodý“. Test v novém souboru. |
| AC25 | SPLNĚNO | Partner předvolený (dítě u Květy, `test`); „Druhý rodič neuveden“ u Bedřicha dala dítě jen jemu. |
| AC26 | SPLNĚNO | Scénář 5: bez výběru `vyberte, s kým dítě je`; s Danou je Radka u Filipa polorodý sourozenec. |
| AC27 | SPLNĚNO | Adoptované s partnerem (Květa + Bedřich) i bez (Samota), biologické s partnerem i bez; `adopce` a přerušovaná čára; „nevlastní“ se nenabízí. |
| AC28 | SPLNĚNO | Po opravě `a7f1d9c` ověřeno testerem: během přípravy stromu po smazání se neuloží nic a `Neuložené změny` zůstane (200 osob, myš i skript). |
| AC29 | SPLNĚNO | Scénář 10: znovu otevřený soubor má stejné karty, druhé uložení bajt po bajtu shodné, `version` 1. Test v novém souboru (vazby, typy, sňatky). |
| AC30 | SPLNĚNO | Ukázka: po úpravě i smazání `Upravená ukázková data`, také po uložení. |
| AC31 | SPLNĚNO | Úsporný soubor 5 242 780 B (odsazený 5 243 476 B) se otevřel, uložil bajt po bajtu stejně a znovu otevřel. |
| AC32 | SPLNĚNO | Kořen, osoba, `birth`, partnerství, dítě i zápis přes `\u004e` → odmítnuto se jménem položky, strom zůstal; stejné názvy a text v hodnotách prošly. Všech 10 souborů `chyba-*` dál odmítnuto. |
| AC33 | SPLNĚNO | Edge (headless), Issues přes DevTools protokol: žádný nález u úpravy a tří formulářů příbuzných; kontrolní pole bez `id`/`name` hlášeno bylo. Všechna pole mají `id` i `name`, `autocomplete="off"`, `spellcheck="false"`. |
| AC34 | SPLNĚNO | `<img onerror>`, `<b>`, `<i>`, `<s>` v nadpisu, volbách „S kým“, důvodu zákazu, formuláři, detailu, kartě a dotazu na smazání jen jako text; žádný prvek nevznikl, skript se nespustil. |
| AC35 | SPLNĚNO | Jen klávesnicí: všechny formuláře otevřeny, zavřeny Esc i „Zrušit“ → fokus na otevíracím tlačítku; po úpravě na „Upravit“; po přidání na příslušném tlačítku; po smazání na ploše, Enter pak otevře detail. |
| AC36 | SPLNĚNO | Build z `preview`: konzole i Issues prázdné, požadavky jen 4× GET `localhost:4173`, `localStorage`, `sessionStorage` i cookies prázdné, v HTML CSP `connect-src 'none'`. |
| AC37 | SPLNĚNO | `lint`, `typecheck`, `build` prošly, `test` 501 (s mými testy 506); `package.json` a lock beze změny. `build` upozorňuje na velikost balíčku (elkjs, neblokuje). |
| AC38 | SPLNĚNO | Diff `docs/ai/` odpovídá chování; backlog uvádí „rozpracováno“. |

### Závady
1. **„Uložit soubor“ jde spustit, zatímco se strom po smazání připravuje** (porušuje pravidlo „Společné“: „nelze spustit … akci z lišty“; dotýká se AC28). `src/ui/FileBar.tsx` tlačítko nevypíná a `save` v `src/ui/App.tsx` nekontroluje `busy`; tlačítko během mazání nemá `aria-disabled`.
   - Reprodukce myší: otevřít soubor s 200 až 1000 osobami, otevřít detail, „Smazat“, potvrdit a během „Strom se připravuje…“ kliknout na „Uložit soubor“. Stáhne se soubor, ve kterém smazaná osoba **stále je** (opakovaně ověřeno).
   - Horší varianta: klik zpracovaný mezi dokončením rozvržení a překreslením uloží stará data **a smaže příznak** `Neuložené změny`; osoba ze stromu zmizí, F5 nevaruje a soubor ji obsahuje. Vyvoláno 4 ze 4 pokusů skriptovaným kliknutím (`element.click()` 20–100 ms po potvrzení, 200 osob). Skutečnou myší se v 42 pokusech nepodařilo.
   - Návrh: během přípravy stromu uložení vypnout (`aria-disabled`, kontrola přes zámek, ne jen přes vykreslený stav). Test `addPerson.test.tsx` (řádek 169) dnes očekává, že se „Uložit soubor“ nevypíná, bude potřeba ho upravit.

### Postřehy (neblokují)
- Dvojklik na „Uložit změny“: úprava se provede jednou, ale druhý klik dopadne na plochu pod zavřeným formulářem a může zavřít detail.
- Víceřádkový text ze souboru v jednořádkovém poli (např. povolání) se ve formuláři ukáže spojený; nezměněný zůstane v datech beze změny, po úpravě pole o zalomení přijde.

### Velký strom (od potvrzení po překreslení, včetně cca 0,2 s čekání skriptu)
| Strom | Přidání | Smazání |
|---|---|---|
| ukázka (98 osob) | 0,28–0,47 s | 0,33 s |
| ukázka + 102 samostatných osob (200) | 0,46 s | 0,43 s |
| 200 osob v šesti generacích | 0,55–0,57 s | 0,41–0,57 s |

Karty se nepřekrývaly v žádném zkoušeném stavu.

### Regrese 002–005
V pořádku: přiblížení a oddálení tlačítky, kolečkem a klávesami, posun tažením a šipkami, „celý strom“, detail (Enter, odkaz na příbuzného, Esc), „Přidat osobu“, „Nový rodokmen“ s dotazem, uložení, otevření, odmítnutí vadných souborů.

### Neověřeno
- Ruční průchod člověkem v okně Edge (vizuálně jen dva snímky obrazovky; panel „Problémy“ čten přes protokol).
- `npm ci` (nespouštěno kvůli běžícímu cizímu `preview`).
- Během testování dvakrát přestal odpovídat headless ovladač (při dlouhé sérii pokusů). Vytížení procesu nenasvědčovalo smyčce v aplikaci a opakovaný průchod stejným krokem prošel; příčina nezjištěna.
- Šifrování a špatné heslo: netýká se (story 007).

Nové testy: `src/model/story006.acceptance.test.ts` (AC11, AC24, AC26, AC29, AC31). K závadě 1 test nepřidán, aby sada zůstala zelená.

## Návod pro uživatelský test
Spuštění a scénáře jsou v části „Pro uživatele“; všechny 1–12 fungovaly tak, jak jsou napsané, beze změny. K tomu:
- Zadávejte jen smyšlené údaje.
- Ve scénáři 3 po hlášení zavřete formulář přes „Zrušit“ a zahození potvrďte.
- Ve scénáři 12 se při F5 s neuloženými změnami prohlížeč nejdřív zeptá; to je správně.
- Na „Uložit změny“ klikejte jen jednou (viz postřehy).

## Rozhodnutí uživatele
2026-12-25:
- **K1** (smazání osoby s vazbami): **a** – smazat lze kohokoli kromě poslední osoby, vazby na ni zaniknou.
- **K2** (osoba bez jména): **a** – pojmenovaná osoba musí mít jméno nebo příjmení i po úpravě; bezejmenné ze souboru lze upravovat; přidání dál jméno vyžaduje.
- **K3** (data ve formuláři): **a** – česky.
- **K4** (rozdělení story): **b** – spojit 006 a 013; přidání rodiče, partnera a dítěte z detailu osoby patří do této story. Nepodporovaný vztah se zakáže se srozumitelným vysvětlením.
- **K5** (typ „nevlastní“): **a** – nenabízí se, jen biologické a adoptované.
- **K6** (druhý rodič a víc dětí): **a** – patří všem dětem partnerství, formulář je předem vyjmenuje.
- **K7** (nový partner a dosavadní děti): **a** – partner se rodičem nestane.
- **K8** (detail po přidání příbuzného): **b** – zůstane detail původní osoby.

2026-12-26: uživatel po vlastním otestování **schválil** zařazení do `main`.
