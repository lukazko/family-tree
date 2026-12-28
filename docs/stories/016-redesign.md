# Story 016 – Redesign, část 1: vizuální základ

**Stav:** plánováno (čeká na rozhodnutí uživatele o vzhledu)
**Větev:** `story/016-redesign`
**Implementátor / recenzent:** developer-a / developer-b
**Návrh vzhledu:** [`docs/design/016-mockup.html`](../design/016-mockup.html) (otevřít dvojklikem v prohlížeči)

## Příběh
Jako uživatel chci, aby aplikace měla jednotný, klidný a moderní vzhled s „papírovým“ dojmem, abych se v ní lépe vyznal a dobře se mi s rodokmenem pracovalo.

## Rozsah
V přískoku je nový vzhled všeho, co aplikace dnes ukazuje:
- hlavička (název, odkud data jsou, „Neuložené změny“), lišta souboru, lišta stromu s legendou,
- plocha stromu, karty osob, čáry, rámeček vybrané osoby,
- hledání osoby a seznam výsledků,
- detail osoby (údaje, příbuzní, tlačítka, důvody nedostupnosti),
- formuláře osoby, příbuzného, propojení a sňatku, dialogy hesla,
- chybové hlášení, chyby ve formulářích, stavy „Strom se připravuje…“, „Strom se nepodařilo zobrazit.“, „Žádná osoba neodpovídá.“,
- ikona aplikace, pokud se podle B2 změní barva.

Samostatnou úvodní obrazovku ani prázdný strom aplikace nemá (po spuštění je vidět ukázka, nový rodokmen začíná formulářem první osoby), takže se nepřidávají.

**Není v přískoku:**
- přeskupení ovládání (jedna horní lišta, nabídka „Soubor“, přiblížení v rohu plochy), nové ovládací funkce a gesta,
- vlastní potvrzovací dialogy místo oken prohlížeče (viz B7),
- tmavý režim (viz B5),
- mobilní zobrazení a tisk (010),
- změny textů, chování, dat, formátu souboru a rozvržení stromu (rozměr karet a mezery zůstávají),
- rodné příjmení (017).

## Pravidla vzhledu
Platí doporučené varianty z bodů k rozhodnutí; po rozhodnutí uživatele se upraví.
- Teplý papírový podklad, světlé plochy panelu a dialogů, tmavý teplý text, cihlová barva pro hlavní akci a vybranou osobu, jemné stíny a zaoblené rohy. Barvy podle palety v návrhu.
- Nadpisy (název aplikace, jméno v detailu, sekce, titulky dialogů) patkovým systémovým písmem, ostatní text bezpatkovým systémovým.
- Tlačítka mají čtyři podoby: hlavní („Uložit soubor“, potvrzení v dialogu), běžné, mazací („Smazat“) a nenápadné („Uložit bez šifrování“).
- Návrh určuje barvy, písmo a styl. Přesné rozměry a odsazení se mohou od obrázku mírně lišit.

## Akceptační kritéria
- AC1: Všechny obrazovky a prvky z oddílu Rozsah mají barvy, zaoblení a styl podle schváleného návrhu; žádné tlačítko, textové pole ani výběr nemá výchozí vzhled prohlížeče. Výjimkou jsou okna prohlížeče (potvrzovací dotazy, výběr souboru), rozbalený seznam výběru a přepínače a zaškrtávací pole, která mohou jen převzít barvu zvýraznění.
- AC2: Nadpisy jsou patkovým a ostatní text bezpatkovým písmem z počítače uživatele; aplikace nestahuje žádné písmo ani obrázek odjinud.
- AC3: Hlavní, běžné, mazací a nenápadné tlačítko jsou na pohled rozlišitelné; nedostupné tlačítko je viditelně ztlumené, nejde jím nic spustit, dá se na něj dostat klávesnicí a jeho důvod je napsaný vedle.
- AC4: Tlačítka v obou lištách zůstávají všechna viditelná, se stejnými popisky a ve stejném pořadí; akce se souborem jsou viditelně oddělené od „Přidat osobu“ a od ovládání stromu.
- AC5: Karty osob mají nový vzhled a muž, žena a neuvedené pohlaví se poznají podle tvaru i bez barev; jména a roky jsou čitelné a nepřesahují kartu, dlouhé jméno se zkrátí jako dosud a celé je v bublině.
- AC6: Poloha karet a průběh čar ve stromu jsou stejné jako dosud; adopce je přerušovaná a legenda barvou i stylem odpovídá čarám.
- AC7: Vybraná osoba má výrazný rámeček, který je vidět i při „Zobrazit celý strom“ a nezaměnitelný s obrysem karty.
- AC8: Detail osoby má zřetelně oddělené sekce a čitelné údaje, obsah a pořadí jsou stejné jako dosud, dlouhý obsah se posouvá uvnitř panelu a panel zůstává stejně široký.
- AC9: Všechny dialogy mají jednotný vzhled (titulek, popsaná pole, hlavní a vedlejší tlačítko, chyba u tlačítek), v okně 800 × 600 se vejdou na obrazovku a delší obsah se posouvá uvnitř dialogu.
- AC10: Chybové hlášení, chyby ve formulářích, „Neuložené změny“ a seznam hledání jsou zřetelné a poznají se i textem nebo tvarem, nejen barvou; zobrazení hlášení ani seznamu nepohne stromem.
- AC11: Vše jde ovládat klávesnicí jako dosud (stejné pořadí Tab a klávesy) a prvek s fokusem, včetně plochy stromu a položky v seznamu hledání, má vždy dobře viditelný rámeček.
- AC12: Text má proti svému podkladu kontrast aspoň 4,5 : 1; obrysy tlačítek a polí, rámeček fokusu, rámeček výběru a čáry stromu aspoň 3 : 1. Netýká se nedostupných (ztlumených) prvků.
- AC13: V oknech 1280 × 720 a 800 × 600 nemá stránka posuvník, prvky se nepřekrývají a žádné tlačítko není uříznuté, a to i s otevřeným detailem a dlouhým názvem souboru.
- AC14: Chování, texty a uložený soubor se nemění; všechny automatické testy projdou beze změny očekávaných výsledků a v sestavené aplikaci konzole nehlásí porušení CSP.

## Testovací scénáře
Výchozí stav: sestavená aplikace (`npm run build`, `npm run preview`) s ukázkovým stromem. Schválený návrh otevřený vedle.

1. Porovnat hlavní obrazovku s návrhem (hlavička, lišty, strom, karty) → barvy, písma a druhy tlačítek odpovídají.
2. Otevřít detail osoby s rodiči, partnerem a dětmi → sekce jsou oddělené, „Smazat“ je odlišené, nedostupná tlačítka mají důvod; dlouhý detail se posouvá jen v panelu.
3. „Zobrazit celý strom“ a vybrat osobu → rámeček je vidět; muž, žena a neuvedeno se liší tvarem (zkontrolovat i ve stupních šedi); adopce je přerušovaná.
4. Jen klávesnicí projít Tabem celou stránku, otevřít detail, formulář a zavřít je → fokus je vždy vidět, pořadí odpovídá dnešnímu, šipky, plus, minus, 0 a Enter na ploše fungují.
5. Postupně otevřít: přidat osobu, upravit, přidat rodiče (nová i existující osoba), upravit sňatek, nastavit heslo, změnit heslo, otevřít zašifrovaný soubor → jednotný vzhled.
6. Chybové stavy: prázdné jméno ve formuláři, neshodná hesla, špatné heslo, neplatný soubor z `examples/` → chyba je výrazná a srozumitelná, hlášení nepohne stromem a jde zavřít.
7. Hledat `vzorn`, poté `xyz` → seznam se zvýrazněnou položkou a zprávy vypadají podle návrhu, strom se nehne.
8. Zmenšit okno na 800 × 600, otevřít detail a formulář osoby → žádný posuvník stránky, nic uříznutého, dialog se posouvá uvnitř.
9. Otevřít soubor s velmi dlouhým jménem a jménem se značkami HTML → nerozbije rozložení, značky jsou vidět jako text.
10. Uložit soubor, otevřít ho znovu → stejná data. V nástrojích prohlížeče: konzole bez chyb CSP, v síti jen soubory aplikace.

## Technický návrh (stručně)
- Hlavně `src/ui/styles.css`: barvy a písma jako proměnné v `:root`.
- Drobné úpravy značek: třídy pro druhy tlačítek (`FileBar`, `PersonPanel`, `FormDialog`, `LoadError`, `TreeView`), oddělovač skupin v liště; případně `TreeDrawing` (zaoblení, papírový stín druhým tvarem) a `public/favicon.svg`.
- Bez nových závislostí, bez změn v `model` a `io`.

**Rizika:**
- Testy čtou vykreslené HTML: zachovat `<h1>Rodokmen</h1>` bez atributů, třídy `person-actions`, `section-actions`, `relation-action` (včetně pořadí atributů `class`, `aria-label`, `aria-disabled`), `hint`, `link link-adopted`; v `TreeDrawing` nepřidávat další `<title>`.
- Neměnit `CARD_WIDTH`, `CARD_HEIGHT` ani mezery rozvržení. Písmo na kartách nechat bezpatkové stejné velikosti, aby se jména vešla.
- Vyšší lišty zmenší plochu stromu; hlídat hlavně 800 × 600. Hledání zůstává první ve své liště, jinak seznam vyjede z okna.
- Stín přes CSS `filter` na stovce karet může zpomalit posun; nepoužívat.
- Plocha stromu a panel: měřítko a „celý strom“ počítají se šířkou panelu a okrajem plochy, změnu okraje ověřit klikem vedle karet a přiblížením kolečkem.
- Po přískoku doplnit do `conventions.md` paletu a druhy tlačítek.

## Bezpečnostní poznámky
- CSP se nemění. Styly jen v CSS souboru, žádné atributy `style` v HTML, žádná písma, obrázky ani ikony z cizích zdrojů (ani jako `data:`, politika je zablokuje).
- Data ze souboru dál jen jako text; nepřenášet je do CSS (`content`, proměnné).
- Pole hesla zůstávají beze změny (bez `<form>` a `name`, stejné atributy).
- Soubor návrhu v `docs/design/` je samostatná ukázka se smyšlenými jmény, do aplikace se nesestavuje.

## Body k rozhodnutí
Varianty jsou nakreslené v návrhu pod stejným označením.

**B1. Jak barevné mají být karty osob?**
- A: jemně tónovaná výplň a barevný obrys (modrá, okrová, šedá). Pohlaví je vidět na první pohled i na malém stromu.
- B: bílé karty, barevný jen obrys. Čistší, ale na zmenšeném stromu hůř rozlišitelné.
- C: bez barev, jen tvar. Nejklidnější, pohlaví se pozná nejhůř.
- Doporučení: A. Rozhodnutí: –

**B2. Jaká má být barva zvýraznění (hlavní tlačítko, vybraná osoba, ikona)?**
- A: cihlová, nejblíž vzhledu produktů Claude a „papíru“.
- B: zelená jako dnešní ikona. Spojení se stromem, méně výrazný posun vzhledu.
- C: modrá. Neutrální, ale splývá s barvou fokusu a mužských karet.
- Doporučení: A. Chyby a mazání zůstávají tmavě červené ve všech variantách. Rozhodnutí: –

**B3. Kde použít patkové (knižní) písmo?**
- A: jen v nadpisech; karty a text bezpatkové.
- B: i na kartách. Víc „kronika“, ale jména jsou širší a část se jich zkrátí dřív.
- C: nikde. Střízlivější, méně papírové.
- Doporučení: A. Rozhodnutí: –

**B4. Mají se v této části přesouvat ovládací prvky?**
- A: ne, lišty zůstanou, jen se tlačítka seskupí a odliší. Přesuny přijdou v další části.
- B: ano, jedna horní lišta a přiblížení v rohu plochy. Víc místa pro strom, ale plovoucí tlačítka mohou zakrýt karty a přískok bude větší.
- Doporučení: A. Rozhodnutí: –

**B5. Chcete tmavý režim?**
- A: ne, jen světlý vzhled.
- B: ano, podle nastavení počítače. Asi dvojnásobek práce s barvami a kontrolou; lépe jako samostatná story.
- Doporučení: A (případně později zvlášť). Rozhodnutí: –

**B6. Jak silný má být „papírový“ dojem?**
- A: teplé hladké plochy a jemné stíny.
- B: navíc tečkovaný podklad stromu. Výraznější charakter, ale víc rušivý a při posunu stromu se tečky nehýbou.
- Doporučení: A. Rozhodnutí: –

**B7. Potvrzovací dotazy (smazat osobu, zahodit změny…) kreslí prohlížeč a nejde je nastylovat. Co s nimi?**
- A: v této části je nechat, vlastní dialogy udělat v další. Vzhled nebude u dotazů jednotný.
- B: nahradit už teď. Jednotné, ale mění se chování potvrzování (klávesnice, fokus), přískok bude výrazně větší a riskantnější.
- Doporučení: A. Rozhodnutí: –

## Implementační poznámky
(vyplní vývojář)

## Recenze
(verdikt a výhrady, po kolech)

## Výsledek testování
| AC | Verdikt | Důkaz |
|---|---|---|

## Návod pro uživatelský test
(vyplní se po testování)

## Rozhodnutí uživatele
(schváleno / vráceno + připomínky, datum)
