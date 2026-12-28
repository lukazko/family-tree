# Story 016 – Redesign, část 1: vizuální základ

**Stav:** rozpracováno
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
- ikona aplikace (přebarví se na cihlovou),
- vlastní dialogy místo všech oken `confirm` a `alert` prohlížeče (viz „Dotazy a upozornění“).

Samostatnou úvodní obrazovku ani prázdný strom aplikace nemá (po spuštění je vidět ukázka, nový rodokmen začíná formulářem první osoby), takže se nepřidávají.

**Není v přískoku:**
- přeskupení ovládání (jedna horní lišta, nabídka „Soubor“, přiblížení v rohu plochy), nové ovládací funkce a gesta,
- varování při zavření nebo obnovení záložky (`beforeunload`): kreslí a ovládá ho dál prohlížeč,
- okno pro výběr souboru,
- tmavý režim,
- mobilní zobrazení a tisk (010),
- změny textů dotazů a hlášení, dat, formátu souboru a rozvržení stromu (rozměr karet a mezery zůstávají); nové jsou jen titulky a popisky tlačítek dialogů,
- jiné změny chování než ty, které plynou z vlastních dialogů,
- rodné příjmení (017).

## Pravidla vzhledu
- Teplý papírový podklad (hladký, bez vzoru), světlé plochy panelu a dialogů, tmavý teplý text, cihlová barva pro hlavní akci, vybranou osobu a ikonu, jemné stíny a zaoblené rohy. Barvy podle palety v návrhu. Jen světlý vzhled.
- Karty osob mají jemně tónovanou výplň a barevný obrys podle pohlaví (modrá, okrová, šedá).
- Nadpisy (název aplikace, jméno v detailu, sekce, titulky dialogů) patkovým systémovým písmem, ostatní text včetně karet bezpatkovým systémovým.
- Tlačítka mají čtyři podoby: hlavní („Uložit soubor“, potvrzení ve formuláři), běžné, mazací („Smazat“) a nenápadné („Uložit bez šifrování“). Chyby a mazání jsou tmavě červené.
- Návrh určuje barvy, písmo a styl. Přesné rozměry a odsazení se mohou od obrázku mírně lišit.

## Dotazy a upozornění
Dialog má titulek, **celý dosavadní text beze změny** a tlačítka. V dotazu je první potvrzovací tlačítko a druhé bezpečné („Zrušit“, u zrušení partnerství „Ponechat“, viz B8).

| Kdy | Titulek | Potvrzovací tlačítko |
|---|---|---|
| Otevření souboru nebo „Nový rodokmen“ s neuloženými změnami | Zahodit změny? | Zahodit (mazací) |
| Zavření vyplněného formuláře osoby, příbuzného, propojení nebo sňatku | Zahodit rozepsané? | Zahodit (mazací) |
| Smazání osoby | Smazat osobu? | Smazat (mazací) |
| Odebrání vazby rodič–dítě | Odebrat vazbu? | Odebrat (mazací) |
| Zrušení partnerství | Zrušit partnerství? | Zrušit partnerství (mazací) |
| Uložení bez šifrování | Uložit bez šifrování? | Uložit bez šifrování (běžné) |

Upozornění (jediná osoba nejde smazat, smazání nebo změna vazby se nepovedla, soubor se nepodařilo zašifrovat) má titulek „Upozornění“ a jediné tlačítko „Zavřít“.

Chování:
- **Fokus po otevření:** v dotazu vždy na bezpečném tlačítku (i u uložení bez šifrování), v upozornění na „Zavřít“. Na rozdíl od okna prohlížeče tedy samotný Enter nic nepotvrdí.
- **Escape** = bezpečná volba. Totéž platí, kdyby dialog zavřel sám prohlížeč. Klik vedle dialogu nedělá nic, Tab neopustí dialog.
- **Náhodné potvrzení:** opakování podržené klávesy (Enter, mezerník, Escape) dialog nepotvrdí ani nezavře; dvojklik na tlačítko, které dialog vyvolalo, nic nepotvrdí.
- **Návrat fokusu:** po bezpečné volbě na prvek, odkud se dialog vyvolal (tlačítko, u formuláře pole nebo tlačítko, kde fokus byl; po heslu k souboru „Otevřít soubor“). Po potvrzení tam, kam jde dnes po provedení akce (např. po smazání nebo zrušení partnerství), jinak na tlačítko, které akci spustilo.
- **Nad formulářem:** dotaz na zahození leží nad formulářem. „Zrušit“ i Escape vrátí formulář se vším rozepsaným, „Zahodit“ zavře dotaz i formulář.
- **Souběh:** je otevřený nejvýš jeden dotaz nebo upozornění a dokud se neodpoví, nespustí se žádná jiná akce. Během přípravy změny nebo ukládání se další dotaz neotevře. Tlačítka dialogu jsou použitelná, i když na odpověď čeká rozpracovaná akce (otevírání souboru).

## Akceptační kritéria
- AC1: Všechny obrazovky a prvky z oddílu Rozsah mají barvy, zaoblení a styl podle schváleného návrhu; žádné tlačítko, textové pole ani výběr nemá výchozí vzhled prohlížeče a žádný dotaz ani upozornění aplikace se neukáže oknem prohlížeče. Výjimkou jsou výběr souboru, varování při zavření záložky, rozbalený seznam výběru a přepínače a zaškrtávací pole, která mohou jen převzít barvu zvýraznění.
- AC2: Nadpisy jsou patkovým a ostatní text bezpatkovým písmem z počítače uživatele; aplikace nestahuje žádné písmo ani obrázek odjinud.
- AC3: Hlavní, běžné, mazací a nenápadné tlačítko jsou na pohled rozlišitelné; nedostupné tlačítko je viditelně ztlumené, nejde jím nic spustit, dá se na něj dostat klávesnicí a jeho důvod je napsaný vedle.
- AC4: Tlačítka v obou lištách zůstávají všechna viditelná, se stejnými popisky a ve stejném pořadí; akce se souborem jsou viditelně oddělené od „Přidat osobu“ a od ovládání stromu.
- AC5: Karty osob mají nový vzhled a muž, žena a neuvedené pohlaví se poznají podle tvaru i bez barev; jména a roky jsou čitelné a nepřesahují kartu, dlouhé jméno se zkrátí jako dosud a celé je v bublině.
- AC6: Poloha karet a průběh čar ve stromu jsou stejné jako dosud; adopce je přerušovaná a legenda barvou i stylem odpovídá čarám.
- AC7: Vybraná osoba má výrazný rámeček, který je vidět i při „Zobrazit celý strom“ a nezaměnitelný s obrysem karty.
- AC8: Detail osoby má zřetelně oddělené sekce a čitelné údaje, obsah a pořadí jsou stejné jako dosud, dlouhý obsah se posouvá uvnitř panelu a panel zůstává stejně široký.
- AC9: Všechny dialogy (formuláře, hesla, dotazy, upozornění) mají jednotný vzhled (titulek, popsaná pole, tlačítka, chyba u tlačítek), v okně 800 × 600 se vejdou na obrazovku a delší obsah se posouvá uvnitř dialogu.
- AC10: Chybové hlášení, chyby ve formulářích, „Neuložené změny“ a seznam hledání jsou zřetelné a poznají se i textem nebo tvarem, nejen barvou; zobrazení hlášení ani seznamu nepohne stromem.
- AC11: Vše jde ovládat klávesnicí jako dosud (stejné pořadí Tab a klávesy na stránce a ve formulářích; dialogy dotazů a upozornění podle AC16) a prvek s fokusem, včetně plochy stromu a položky v seznamu hledání, má vždy dobře viditelný rámeček.
- AC12: Text má proti svému podkladu kontrast aspoň 4,5 : 1; obrysy tlačítek a polí, rámeček fokusu, rámeček výběru a čáry stromu aspoň 3 : 1. Netýká se nedostupných (ztlumených) prvků. Nenápadné tlačítko („Uložit bez šifrování“) je podle schváleného návrhu bez obrysu, u něj se měří jen kontrast textu.
- AC13: V oknech 1280 × 720 a 800 × 600 nemá stránka posuvník, prvky se nepřekrývají a žádné tlačítko není uříznuté, a to i s otevřeným detailem a dlouhým názvem souboru.
- AC14: Texty dotazů, hlášení a ostatních částí aplikace, data a uložený soubor se nemění. Chování se mění jen v dotazech a upozorněních podle AC15 a AC16; varování při zavření záložky funguje jako dosud. Automatické testy projdou; upravit se smí jen způsob, jakým nahrazují potvrzovací okno, a s tím spojené čekání na odpověď, ne očekávané texty a výsledky. V sestavené aplikaci konzole nehlásí porušení CSP.
- AC15: Ve všech případech z oddílu „Dotazy a upozornění“ se ukáže dialog aplikace s uvedeným titulkem, dosavadním textem a tlačítky; potvrzení provede akci právě jednou, bezpečná volba nezmění nic (data, „Neuložené změny“, formulář) a nic nestáhne.
- AC16: Dialogy dotazů a upozornění splňují všechny body „Chování“ (výchozí fokus, Escape, podržená klávesa a dvojklik, návrat fokusu, dotaz nad formulářem, jen jeden najednou).

## Testovací scénáře
Výchozí stav: sestavená aplikace (`npm run build`, `npm run preview`) s ukázkovým stromem. Schválený návrh otevřený vedle.

1. Porovnat hlavní obrazovku s návrhem (hlavička, lišty, strom, karty, ikona záložky) → barvy, písma a druhy tlačítek odpovídají.
2. Otevřít detail osoby s rodiči, partnerem a dětmi → sekce jsou oddělené, „Smazat“ je odlišené, nedostupná tlačítka mají důvod; dlouhý detail se posouvá jen v panelu.
3. „Zobrazit celý strom“ a vybrat osobu → rámeček je vidět; muž, žena a neuvedeno se liší tvarem (zkontrolovat i ve stupních šedi); adopce je přerušovaná.
4. Jen klávesnicí projít Tabem celou stránku, otevřít detail, formulář a zavřít je → fokus je vždy vidět, pořadí odpovídá dnešnímu, šipky, plus, minus, 0 a Enter na ploše fungují.
5. Postupně otevřít: přidat osobu, upravit, přidat rodiče (nová i existující osoba), upravit sňatek, nastavit heslo, změnit heslo, otevřít zašifrovaný soubor → jednotný vzhled.
6. Chybové stavy: prázdné jméno ve formuláři, neshodná hesla, špatné heslo, neplatný soubor z `examples/` → chyba je výrazná a srozumitelná, hlášení nepohne stromem a jde zavřít.
7. Hledat `vzorn`, poté `xyz` → seznam se zvýrazněnou položkou a zprávy vypadají podle návrhu, strom se nehne.
8. Zmenšit okno na 800 × 600, otevřít detail, formulář osoby a dotaz na smazání → žádný posuvník stránky, nic uříznutého, dialog se posouvá uvnitř.
9. Otevřít soubor s velmi dlouhým jménem a jménem se značkami HTML, zkusit takovou osobu smazat → rozložení i dialog drží, značky jsou vidět jako text.
10. Uložit soubor, otevřít ho znovu → stejná data. V nástrojích prohlížeče: konzole bez chyb CSP, v síti jen soubory aplikace.
11. „Smazat“ → dialog, fokus na bezpečném tlačítku. Enter → nic se nesmaže, fokus zpět na „Smazat“. Znovu a Escape, totéž. Znovu a potvrdit → osoba zmizí, „Neuložené změny“.
12. Na „Smazat“ podržet Enter několik sekund; na „Smazat“ a „Uložit bez šifrování“ dvojkliknout → nic se nesmaže ani nestáhne.
13. Rozepsat formulář (přidat i upravit osobu, sňatek), stisknout Escape → dotaz nad formulářem. Escape znovu, poté podržený Escape → formulář zůstane s rozepsaným textem a fokusem. „Zahodit“ → zavře se obojí. Nevyplněný formulář se zavře bez dotazu.
14. S neuloženou změnou: „Nový rodokmen“ a „Otevřít soubor“ (nešifrovaný i zašifrovaný s heslem) → dotaz; bezpečná volba ponechá původní strom a vrátí fokus na tlačítko, „Zahodit“ pokračuje. Vadný soubor → hlášení bez dotazu.
15. „Uložit bez šifrování“ → zrušení nic nestáhne, potvrzení stáhne právě jeden soubor s aktuálními daty.
16. Odebrat vazbu s rodičem a zrušit partnerství (zrušit i potvrdit) → text dotazu jako dosud, po potvrzení změna a fokus jako dosud.
17. Smazat jedinou osobu nového rodokmenu (pokud to tlačítko dovolí) → upozornění, „Zavřít“, Enter i Escape ho zavřou a osoba zůstane. Hlášení při selhání šifrování nebo rozvržení ověří automatický test.
18. S neuloženou změnou při otevřeném dotazu zavřít záložku → objeví se varování prohlížeče; po „Zůstat“ je dotaz dál otevřený a funkční.
19. Zopakovat scénáře 11–13 v Chrome i Firefoxu (liší se v zacházení s Escape).

## Technický návrh (stručně)
- `src/ui/styles.css`: barvy a písma jako proměnné v `:root`.
- Drobné úpravy značek: třídy pro druhy tlačítek (`FileBar`, `PersonPanel`, `FormDialog`, `LoadError`, `TreeView`), oddělovač skupin v liště; případně `TreeDrawing` (zaoblení, papírový stín druhým tvarem) a `public/favicon.svg`.
- Nová komponenta dialogu dotazu a upozornění a rozhraní typu `ask(...): Promise<boolean>` / `notify(...)`, které jde v testech nahradit (testy nemají DOM a serverové vykreslení dialog neodklikne).
- `App.tsx`: nahradit 5× `window.confirm` a 5× `window.alert` (mazání, odebrání, zrušení, obě uložení, zahození změn). `mayDiscard` v `shown.ts` a `FormDialog.tsx` přejdou na asynchronní odpověď.
- `saveWhileBusy.test.tsx` stubuje `window.confirm` a musí se upravit; texty dotazů v testech zůstávají.
- Nové titulky a popisky do `strings.ts`. Bez nových závislostí, bez změn v `model` a `io`.

**Rizika asynchronního potvrzení:**
- **Zámek:** dotaz a navazující akce musí běžet pod jedním zámkem (`run`/`exclusive`). Dnes `onRemoveParent`, `onDissolve` a `remove` dotaz kladou před zámkem a `relate` si ho bere samo; vnořené volání by zámek potichu odmítl.
- **Zastaralý stav:** po odpovědi číst `latest.current`, ne hodnoty z doby dotazu (`remove` čte `data` před dotazem, `savePlain` používá `shown` z vykreslení). Ověřit, že osoba nebo svazek stále existují.
- **busy:** otevírání souboru se ptá uvnitř `run`, takže `busy` je zapnuté; dialog na něm nesmí záviset, jinak se nedá odpovědět.
- **Uživatelská aktivace:** stažení souboru spustit hned v návaznosti na klik na potvrzení, bez dalších čekání. Otevření výběru souboru (`field.click()`) musí zůstat přímo v kliknutí; dotaz na zahození se proto dál klade až po výběru a kontrole souboru.
- **Dvojí spuštění:** odpověď vyřídit jen jednou (klik a současně `close`/`cancel`).
- **Vnořené dialogy:** události Escape, `cancel` a `close` z dotazu nesmí doběhnout do `FormDialog` (bublání v React stromu), jeho `onClose` nesmí formulář znovu otevřít nad dotaz. Chrome může při opakovaném Escape zavřít dialog i přes `preventDefault`.
- **Fokus:** po hesle k souboru zaniká dialog hesla i s polem, které mělo fokus, takže návrat na „Otevřít soubor“ je nutné předat. „Nový rodokmen“ po potvrzení otevírá formulář; zavíraný dotaz mu nesmí vzít fokus. Fokus po smazání a zrušení partnerství nesmí přebít obnova fokusu dialogu.

**Rizika vzhledu:**
- Testy čtou vykreslené HTML: zachovat `<h1>Rodokmen</h1>` bez atributů, třídy `person-actions`, `section-actions`, `relation-action` (včetně pořadí atributů `class`, `aria-label`, `aria-disabled`), `hint`, `link link-adopted`; v `TreeDrawing` nepřidávat další `<title>`.
- Neměnit `CARD_WIDTH`, `CARD_HEIGHT` ani mezery rozvržení. Písmo na kartách nechat bezpatkové stejné velikosti, aby se jména vešla.
- Vyšší lišty zmenší plochu stromu; hlídat hlavně 800 × 600. Hledání zůstává první ve své liště, jinak seznam vyjede z okna.
- Stín přes CSS `filter` na stovce karet může zpomalit posun; nepoužívat.
- Plocha stromu a panel: měřítko a „celý strom“ počítají se šířkou panelu a okrajem plochy, změnu okraje ověřit klikem vedle karet a přiblížením kolečkem.

Po přískoku doplnit do `conventions.md` paletu a druhy tlačítek a v `architecture.md` nahradit zmínky o `window.confirm`.

## Bezpečnostní poznámky
- CSP se nemění. Styly jen v CSS souboru, žádné atributy `style` v HTML, žádná písma, obrázky ani ikony z cizích zdrojů (ani jako `data:`, politika je zablokuje).
- Data ze souboru dál jen jako text, i jména v dialozích (žádné `innerHTML`); nepřenášet je do CSS (`content`, proměnné). Zkracování dlouhých jmen v dotazech zůstává.
- Varování před nešifrovaným uložením zůstává se stejným textem, fokus je na bezpečné volbě a nic se nestáhne bez výslovného potvrzení.
- Dotaz na zahození chrání neuložená data: jakýkoli jiný způsob zavření než potvrzovací tlačítko znamená nezahazovat.
- Pole hesla zůstávají beze změny (bez `<form>` a `name`, stejné atributy). Heslo ani klíč se nepředávají dialogu dotazu.
- Soubor návrhu v `docs/design/` je samostatná ukázka se smyšlenými jmény, do aplikace se nesestavuje.

## Body k rozhodnutí
Varianty B1–B7 jsou nakreslené v návrhu pod stejným označením. Rozhodnutí uživatele ze dne 2026-12-28.

| Bod | Otázka | Rozhodnutí |
|---|---|---|
| B1 | Barevnost karet | A: tónovaná výplň a barevný obrys |
| B2 | Barva zvýraznění | A: cihlová |
| B3 | Patkové písmo | A: jen v nadpisech |
| B4 | Přesun ovládacích prvků | A: ne, jen seskupit a odlišit |
| B5 | Tmavý režim | A: ne |
| B6 | Síla „papírového“ dojmu | A: hladké plochy a jemné stíny |
| B7 | Potvrzovací dotazy prohlížeče | B: nahradit vlastními dialogy už v tomto přískoku |

**B8. Popisek tlačítka, které v dotazu nic neudělá:** „Zrušit“, podle schváleného návrhu (B7) a dnešního okna prohlížeče (rozhodl projektový manažer). Výjimka: v dotazu na zrušení partnerství se jmenuje „Ponechat“ (rozhodnutí uživatele, 2026-12-28).

## Implementační poznámky
**Co a proč**
- Vzhled je téměř celý v `ui/styles.css` (barvy a písma v `:root`). Ve značkách přibyly jen třídy `primary` a `danger`, oddělovače v obou lištách, stín karty (druhý tvar) a zaoblení rámečku výběru; ikona je cihlová. Muž má na kartě zaoblení 4 místo 2 podle návrhu.
- Tlačítka lišty souboru se stylují podle pozice, protože stávající testy vyžadují jejich značku beze změny.
- Dialogy: `ui/prompts.ts`, `ui/questions.ts`, `ui/QuestionDialog.tsx`, `ui/useDialogs.ts`, `ui/askContext.ts`; popis v `architecture.md`.
- Nad zadání: držený Esc nezavře detail (`TreeView`), jinak by po zavření dotazu pokračoval do stránky. Klik myší na potvrzovací tlačítko se ignoruje i prvních 500 ms po otevření (pojistka proti dvojkliku v prohlížeči, který by druhý klik nezapočítal). Tab v dotazu obíhá jen jeho tlačítka.
- Seznam výběru má vlastní šipku kreslenou přechody v CSS (obrázek přes `data:` by politika zablokovala).
- Nenápadné tlačítko „Uložit bez šifrování“ nemá podle schváleného návrhu viditelný obrys (AC12 se tak týká jen jeho textu).
- V testech se změnila jen náhrada potvrzovacího okna v `saveWhileBusy.test.tsx`. Nové: `prompts.test.tsx`, `questionsInApp.test.tsx`, `formDiscard.test.tsx`.

**Ověřeno vývojářem** (sestavená aplikace, headless Edge, 1280 × 720 a 800 × 600): otevření dotazu a fokus, Enter, Escape, držený Enter i Escape, dvojklik, klik vedle, Tab, dotaz nad formulářem, smazání, nový rodokmen, zrušené uložení bez šifrování, otevření zašifrovaného souboru se zahozením i bez, chybové hlášení, žádný posuvník stránky, konzole bez porušení CSP (jen doporučení prohlížeče k poli hesla mimo `<form>`, které je záměrné). Neověřeno: Firefox, varování při zavření záložky s otevřeným dotazem, kontrasty měřením.

**Jak ručně vyzkoušet:** `npm run build`, `npm run preview`, projít testovací scénáře výše.

### Úpravy po vrácení (R1–R3 a závada AC8)
- R1: ikonky kreslí `ui/Icon.tsx` (obě lišty, devět tlačítek). Popisky a pořadí se nemění.
- R2: tři proměnné zvýraznění podle varianty B2-B a barva ikony aplikace. Kontrast: bílá na zelené 7,7 : 1, rámeček výběru na ploše stromu 7,5 : 1.
- R3: `RelationButton` umí obalit jméno a „×“ do `.bubble`. Poznámka „adopce“ se posunula za bublinu; pořadí Tab a popisky beze změny.
- AC8: `font-size: 15px` je na `body`, takže panel má 352 px, dialog 448 px a pole hledání 224 px. Tím se vrátily i mezery v `rem` na 16px základ.
- Drobnost z testu: nenápadné tlačítko má po najetí myší podklad a tmavý text.
- Testy se upravily jen ve značkách (ikonka uvnitř tlačítka, obal bubliny); přibyl test ikonek a bubliny.
- V okně 800 × 600 se lišta souboru nově zalomí před „Přidat osobu“ (oddělovač zůstane na konci prvního řádku).

Vyzkoušet: ikonky a zelená na hlavní obrazovce; v detailu osoby s partnerem a dětmi Tab přes jméno a „×“; v nástrojích prohlížeče šířka `.person-panel` 352 px.

### Nový vzhled stromu (R4)
- Karty, čáry a podklad podle varianty A: `ui/TreeDrawing.tsx`, `ui/linkPath.ts` (zaoblená kolena), `ui/cardText.ts` (zkracování), `ui/dotGrid.ts` (tečky, posouvají se a škálují se stromem). Rozvržení, rozměry karet a legenda beze změny.
- Odchylky od návrhu: značka pohlaví je o něco menší a jméno o 2 px níž, aby se nepřekrývaly; příjmení se zkracuje dřív (asi 15 znaků), protože patkové písmo je širší; okraj karty drží 1 px i při oddálení, aby byl „celý strom“ čitelný.
- AC5 platí ve znění R4: pohlaví se pozná podle značky v rohu, tvar karty je stejný.
- Ověřeno v headless Edge: ukázka, zkušební strom s dlouhými a chybějícími jmény a adopcí, 200 osob (posun a přiblížení stejně plynulé jako před změnou, medián snímku 16,8 ms), konzole bez hlášení. Ve Firefoxu neověřeno.

Vyzkoušet: „Zobrazit celý strom“ a přiblížit; posun a kolečko (tečky jdou se stromem); vybrat osobu (zelený rámeček); osoba jen se jménem, jen s příjmením a bez údajů; dlouhé jméno (bublina po najetí).

### Úpravy R5 a R6
- R5: tlačítko je samostatná komponenta `ui/AddPersonButton.tsx`; `App` ho předává přes `TreeContent` do druhé lišty, takže je tam (nedostupné) i během přípravy stromu. Oddělovač v prvním řádku zmizel; nenápadné tlačítko se nově stylově pozná podle toho, že za ním následuje poznámka o šifrování.
- Seznam hledání je nejvýš o 14rem užší než okno, protože pole už není první v liště.
- R6: ikonky „Zavřít detail“, „Upravit“, „Smazat“, „Změnit na…“, „Upravit sňatek“ a tři „Přidat…“ (stejná jako „Přidat osobu“).
- Testy se upravily jen ve značkách a v pořadí a počtu tlačítek podle přesunu; testy čtoucí text detailu nově vypouštějí SVG.
- V okně 1280 × 720 se legenda stromu nově zalomí na vlastní řádek a plocha stromu je o něj nižší.
- Ověřeno v headless Edge (1280 × 720 a 800 × 600): pořadí Tab, žádná osamocená čára, seznam hledání v okně, návrat fokusu po Escape z formuláře, panel 352 px bez vodorovného posuvníku, konzole bez hlášení.

Vyzkoušet: „Přidat osobu“ vlevo v druhém řádku, otevřít a zavřít formulář; hledání v užším okně; ikonky v detailu.

### Snubní kroužky jen u sňatku (R7)
- `ui/TreeDrawing.tsx` dostává i `unions` a kroužky kreslí jen na čáru partnerství s neprázdným `married`. Datum sňatku nemění rozvržení (`marriedShown` nechává původní strom), proto se o kroužcích nerozhoduje v `model/layout.ts`; nová data po úpravě sňatku strom jen překreslí.
- Legenda o kroužcích nic netvrdí („Plná čára: partneři a jejich děti“ platí pro obě dvojice), zůstává beze změny.

Vyzkoušet: v detailu osoby s partnerem bez data otevřít „Upravit sňatek“, vyplnit datum a uložit (kroužky se objeví), datum smazat (kroužky zmizí).

### Opravy po 2. kole recenze
- `ui/cardText.ts`: jméno se projde jednou a průchod skončí, jakmile překročí šířku karty; výsledky zkrácení jsou stejné. Test s milionem znaků.
- Snubní kroužky mají výplň plochy, takže čáry jejich vnitřkem neprocházejí. Obě kružnice jsou v jednom `<path>`, aby výplň druhé nezakryla obrys první. V souboru návrhu mají kružnice atribut `fill="none"`, který výplň z CSS přebíjí, takže v návrhu samotném čáry vidět jsou.
- Test: „Přidat osobu“ je na začátku druhé lišty se stromem, během přípravy i při chybě rozvržení.

Vyzkoušet: čára partnerů a kmen k dětem končí u okraje kroužků; osoba s velmi dlouhým jménem se zobrazí bez zamrznutí.

## Recenze
### 1. kolo (developer-b, 2026-12-28): SCHVÁLENO

Lint bez varování, typecheck, 682 testů (52 souborů) a build prošly. Posouzen diff `main...HEAD`, v prohlížeči recenzent neověřoval.

**Zkontrolováno bez výhrad**
- Dotaz i potvrzená akce běží pod jedním zámkem, po odpovědi se čte aktuální stav a existence osoby či vazby, odpověď platí jen jednou, `busy` dialogu nebrání. Dotaz není potomkem formuláře, takže jeho události do něj nebublají. Mezi potvrzením a stažením není žádná práce, která by ztratila aktivaci z kliknutí.
- V existujících testech se očekávání nezměnila, v `saveWhileBusy.test.tsx` jen náhrada potvrzovacího okna.
- CSP beze změny, žádné atributy `style` ani `data:` adresy, texty v dialozích vykresluje React jen jako text.

**Odchylky implementátora**
1. Nenápadné tlačítko bez obrysu: přijato, odpovídá schválenému návrhu a popisek je rozpoznatelný podtržením. Znění AC12 je ale s návrhem v rozporu, viz bod 1 níže.
2. Držený Escape nezavírá detail: přijato, bez toho by po zavření dotazu pokračoval do stránky.
3. Ignorování kliknutí prvních 500 ms: přijato jako přiměřené. Týká se jen myši na potvrzovacím tlačítku, klávesnice a bezpečná volba fungují hned.
4. Styl podle pozice v liště souboru: přijato. Pořadí je dané AC4 a závislost je popsaná v `styles.css` i `conventions.md`.

**Nutné úpravy kódu:** žádné.

**Nutné před testováním (dokumentace, projektový manažer nebo analytik)**
1. `docs/stories/016-redesign.md`, AC12: doplnit výjimku pro obrys nenápadného tlačítka (kontrast se měří na jeho textu), jinak tester nemůže dát jednoznačný verdikt.

**Volitelné (drobnosti)**
1. `src/ui/styles.css`, `.file-bar button:has(+ .separator)`: má stejnou váhu jako obecný `:hover` a je později, takže nenápadné tlačítko nemá odezvu na najetí myší. Návrh: doplnit pravidlo pro `:hover`, např. ztmavit text na `--ink`.
2. `src/ui/styles.css` a `FileBar.tsx`: selektory podle pozice nehlídá žádný test. Návrh: krátký test značek, že „Uložit soubor“ následuje za polem souboru a „Uložit bez šifrování“ je před oddělovačem.
3. `src/ui/QuestionDialog.tsx`: podržený Enter na bezpečném tlačítku dotaz zavře, fokus se vrátí na spouštěcí tlačítko a další opakování dotaz znovu otevře. Nic se nepotvrdí a AC16 to neporušuje; jen ověřit ve scénáři 12, že to nepůsobí rušivě.

### 2. kolo (developer-b, 2026-12-28): PŘEPRACOVAT

Lint bez varování, typecheck, 704 testů (56 souborů) a build prošly. Posouzen diff `9c1c267..HEAD` (R1–R7 a závada AC8), v prohlížeči recenzent neověřoval.

**Blokující**
1. `src/ui/cardText.ts:12-18`: zkracování má kvadratickou složitost, protože po každém odebraném znaku se znovu sčítá šířka celého zbytku. Délku jména nic neomezuje (jen 5 MB na soubor). Naměřeno: 10 000 znaků 3 s, 20 000 znaků 12 s, 40 000 znaků 54 s; u megabajtového jména stránka prakticky zamrzne natrvalo, a to při otevření platného souboru nebo zadání jména ve formuláři. Dosavadní `truncate` byl lineární. Návrh: projít znaky jednou od začátku s průběžným součtem a skončit, jakmile součet přesáhne `width` (vrátit nejdelší začátek se součtem do `width - 1` a „…“); přidat test s velmi dlouhým jménem.

**Drobnosti (nevrací se kvůli nim)**
1. `src/ui/styles.css`, `.rings`: `fill: none` nechává čáru partnerů i kmen k dětem procházet vnitřkem kroužků. Ve schváleném návrhu A mají kroužky výplň plochy (`.a-ring{fill:var(--canvas)}`), takže čáru překrývají. Návrh: `fill: var(--canvas)`, nebo odchylku zapsat.
2. `src/ui/story016.acceptance.test.tsx:1-2`: úvodní komentář slibuje kontrolu „Přidat osobu“ na začátku druhé lišty, ale pořadí v ní ani tlačítko při chybě rozvržení žádný test neověřuje. Návrh: krátký test `TreeContent` ve stavu `error`, případně upravit komentář.
3. `src/ui/TreeContent.tsx`: po přípravě stromu vznikne „Přidat osobu“ jako nový prvek, takže fokus na něm během startu zanikne. Týká se jen krátké chvíle po spuštění; úprava není nutná.

**Zkontrolováno bez výhrad**
- Zaoblená kolena: konce čar a body rozvržení se nemění, body na rovném úseku a zdvojené body jsou ošetřené, koleno nezabere víc než polovinu úseku.
- Kroužky jen na čáře partnerů s vyplněným `married`, po úpravě data se překreslí bez nového rozvržení. Tečky podkladu jdou s posunem a měřítkem a rozteč je vždy kladná. `memo` kresby platí dál, posun a zoom ji nepřekreslují.
- „Přidat osobu“ je během přípravy nedostupná přes `aria-disabled` a zůstává v dosahu klávesnice; po zavření formuláře se má kam vrátit fokus.
- Bubliny: dvě samostatná tlačítka se stejnými popisky a pořadím, vlastní rámeček fokusu, důvod nedostupnosti mimo bublinu.
- Ikonky jsou inline SVG skryté před čtečkou, bez atributů `style` a `data:` adres; CSP beze změny, data ze souboru jen jako text.
- Testy: očekávání se neoslabila. Úpravy jen vypouštějí SVG a obal bubliny a sledují přesun „Přidat osobu“ (R5).

### 3. kolo (developer-b, 2026-12-28): SCHVÁLENO

Lint bez varování, typecheck, 708 testů (56 souborů) a build prošly. Posouzen diff `dab2514..HEAD`, v prohlížeči recenzent neověřoval.

- Blokující výhrada z 2. kola je opravená: `cardLine` projde jméno jednou a skončí po překročení šířky. Shodu výsledků s předchozí verzí ověřilo porovnání na milionu náhodných vstupů (včetně emoji, osamělých surrogátů a mezer) bez rozdílu.
- Kroužky mají výplň plochy a kreslí se až po všech čarách, geometrie je stejná jako dřív.
- Doplněný test pokrývá „Přidat osobu“ na začátku druhé lišty ve všech třech stavech.

**Výhrady:** žádné.

## Výsledek testování
### 1. kolo (tester, 2026-12-28): VRÁTIT VÝVOJÁŘI

**Automatické kontroly:** lint bez varování, typecheck, build prošly; testy 682 (52 souborů), po doplnění `ui/story016.acceptance.test.tsx` 684 (53 souborů).
**Prohlížeč:** sestavená aplikace (`npm run preview`), headless Edge 1280 × 720 a 800 × 600, ovládání přes protokol pro ladění; pro srovnání i sestavená verze z `main`. Firefox 162 headless jen částečně (viz níže). Konzole bez chyb a porušení CSP (jen doporučení k poli hesla mimo `<form>`), v síti jen soubory aplikace (a vnitřní `data:` ikona Edge pro zobrazení hesla).

| AC | Verdikt | Důkaz |
|---|---|---|
| AC1 | SPLNĚNO | Všechna tlačítka, pole a výběry v každém stavu mají plný obrys a zaoblení 8 px (kontrola vypočtených stylů); `window.confirm`/`alert` v kódu není; jediné okno prohlížeče bylo varování při zavření. |
| AC2 | SPLNĚNO | `h1`, `h2`, `h3` patkové, karty, údaje a tlačítka `system-ui`; žádný požadavek na písmo ani obrázek odjinud, v CSS není `url(`, `@import` ani `@font-face`. |
| AC3 | SPLNĚNO | Snímky: čtyři podoby rozlišitelné. „Zrušit partnerství“ se společnými dětmi: průhlednost 0,5, `tabIndex` 0, klik ani Enter nic neudělá, důvod vedle. |
| AC4 | SPLNĚNO | `story016.acceptance.test.tsx`; pořadí Tab na stránce shodné s `main`; oddělovač v obou lištách. |
| AC5 | SPLNĚNO | Tvary muž / žena / neuvedeno se liší i ve stupních šedi; dlouhé jméno zkrácené uvnitř karty; `TreeDrawing.test.tsx` (celé jméno v bublině). |
| AC6 | SPLNĚNO | Posun všech karet a cesty všech čar ve stromu ukázky jsou shodné s `main`; adopce přerušovaná, legenda odpovídá. |
| AC7 | SPLNĚNO | Cihlový rámeček 4 px je vidět i po „Zobrazit celý strom“ (98 osob) a liší se od obrysu karty. |
| AC8 | **NESPLNĚNO** | Panel není stejně široký: `main` 352 px, větev 330 px (1280 × 720), viz závada 1. Ostatní (sekce, obsah a pořadí shodné s `main`, posun uvnitř panelu) splněno. |
| AC9 | SPLNĚNO | Formuláře, hesla, dotazy a upozornění v 800 × 600 uvnitř okna, delší se posouvají uvnitř (např. „Přidat rodiče“), bez vodorovného posuvníku. |
| AC10 | SPLNĚNO | Hlášení (pruh a text), chyby ve formulářích, štítek „Neuložené změny“, seznam hledání se zvýrazněnou položkou i zpráva „Žádná osoba neodpovídá.“; plocha a posun stromu se hlášením ani seznamem nezmění. |
| AC11 | SPLNĚNO | Pořadí Tab na stránce, v detailu a ve formuláři shodné s `main`; Enter a klávesy na ploše (šipky, +, −, 0) fungují; každý prvek s fokusem má obrys, i plocha stromu a položka hledání. |
| AC12 | SPLNĚNO | Výpočet z barev: text nejméně 5,7 : 1 (bílá na cihlové 5,75), obrysy tlačítek a polí nejméně 3,28 : 1 (nejtěsnější dvojice palety 3,05 : 1), fokus aspoň 4,9 : 1, výběr 5,7 : 1, čáry 5,8 : 1. |
| AC13 | SPLNĚNO | 1280 × 720 i 800 × 600 s detailem a dlouhým názvem souboru: stránka bez posuvníku, tlačítka neuříznutá. Chybové hlášení překrývá spodek plochy a panelu jako na `main`, jde zavřít. |
| AC14 | SPLNĚNO | 684 testů; v `strings.ts` jen nové titulky a popisky; `model`, `io` a `config` beze změny; uložený soubor jde otevřít; varování při zavření s neuloženou změnou funguje. |
| AC15 | SPLNĚNO | `questionsInApp.test.tsx`, `prompts.test.tsx`, `formDiscard.test.tsx` a v prohlížeči scénáře 11 a 13–17: titulky, texty, tlačítka (u partnerství „Ponechat“); bezpečná volba nic nezmění a nestáhne. |
| AC16 | SPLNĚNO | Edge: fokus na bezpečném tlačítku, Escape, držený Enter, mezerník a Escape, dvojklik, klik vedle, Tab, návrat fokusu, dotaz nad formulářem. Držený Enter na potvrzení provede akci jednou. Firefox viz níže. |

**Scénáře:** 1–18 prošly v Edge (scénář 2 s výhradou šířky panelu). Ověřeno navíc: špatné heslo i upravený zašifrovaný soubor jsou odmítnuty, strom a neuložené změny zůstanou; uložený soubor neobsahuje jméno v čitelné podobě. Scénář 18: po „Zůstat“ (obnovení i zavření) je dotaz otevřený a obě tlačítka fungují.

**Scénář 19 (Firefox) jen částečně:** v headless Firefoxu fungovalo otevření dotazu klikem, fokus na bezpečném tlačítku, Escape (i opakovaný nad formulářem, rozepsaný text zůstal), zrušení a potvrzení klikem. **Neověřeno:** Enter a mezerník na tlačítkách (headless Firefox je nepřevede na klik ani na prázdné stránce), držené klávesy, viditelnost rámečku fokusu, varování při zavření. Chrome samotný netestován (jen Edge na stejném jádře).

**Závady**
1. **Detail osoby je užší než dosud (AC8).** `:root { font-size: 15px }` v `src/ui/styles.css` zmenšil jednotku `rem`, takže `.person-panel { width: min(22rem, 60%) }` je 330 px místo 352 px (návrh má také 352 px).
   - Kroky: v okně 1280 × 720 otevřít detail libovolné osoby, v nástrojích prohlížeče změřit `.person-panel`; porovnat se sestavením z `main`.
   - Očekáváno: 352 px. Skutečnost: 330 px.
   - Stejnou příčinou jsou o 1/16 užší i dialogy (420 místo 448 px podle návrhu) a pole hledání (210 místo 224 px); to AC neporušuje, ale oprava by je měla vzít v úvahu.

**Drobnosti (nevrací se kvůli nim)**
- Držený Enter na „Zrušit“ / „Ponechat“ dotaz zavře a hned jednou znovu otevře; pak už zůstane. Nic se nepotvrdí.
- Dvojklik na „Zrušit“ ve formuláři může druhým klikem přesunout fokus z bezpečného tlačítka na plochu dotazu (rámeček zmizí). Enter pak nic neudělá, Tab a Escape fungují.
- Nenápadné tlačítko nemá odezvu na najetí myší (nález recenze, potvrzen z CSS).

## Návod pro uživatelský test
(Po opravě závady 1.) Spustit `npm run build` a `npm run preview`, otevřít http://localhost:4173 a vedle `docs/design/016-mockup.html`.

1. Prohlédnout hlavní obrazovku, detail osoby a „Zobrazit celý strom“: líbí se barvy, písmo, karty a rámeček vybrané osoby?
2. Projít formuláře (přidat, upravit, rodič, sňatek) a „Uložit soubor“ s heslem; soubor znovu otevřít.
3. „Smazat“: dotaz má fokus na „Zrušit“; Enter nic nesmaže. Potom potvrdit „Smazat“.
4. U partnerství bez společných dětí zkusit zrušení: tlačítka „Zrušit partnerství“ a „Ponechat“.
5. Ve formuláři něco napsat a stisknout Escape: dotaz nad formulářem, „Zrušit“ vrátí rozepsané.
6. S neuloženou změnou zkusit „Nový rodokmen“, „Uložit bez šifrování“ a zavření záložky.
7. Zmenšit okno na 800 × 600.
8. **Ve Firefoxu** (automaticky ověřeno jen zčásti): body 3 a 5 ovládat klávesnicí (Enter, mezerník, Escape, i držené), zkontrolovat rámeček fokusu a varování při zavření záložky.

## Rozhodnutí uživatele
**2026-12-28: vráceno k přepracování.** Následující body mají přednost před dřívějším zněním story a návrhu (B2, AC1, AC4, AC6):
- R1: tlačítka v hlavním ovládacím panelu (obě lišty) mají jednoduché ikonky; popisky zůstávají. Ikonky jsou vlastní inline SVG v kódu, skryté před čtečkou, bez nové závislosti a cizích zdrojů.
- R2: hlavní barva aplikace je zelená místo cihlové (varianta B2-B v návrhu), včetně ikony aplikace. Chyby a mazání zůstávají tmavě červené.
- R3: křížek pro odebrání vazby je součástí bubliny se jménem příbuzného (jedna bublina, uvnitř jméno a křížek, každý zvlášť ovladatelný myší i klávesnicí; popisky a pořadí Tab beze změny).
- R4: vykreslený rodokmen dostane nový vzhled (moderní, svěží, nádech papíru). Uživatel vybral variantu **A „Listy papíru“** z `docs/design/016-tree-mockup.html` (2026-12-28): lístky se stínem a barevným proužkem, jméno nad patkovým příjmením, značka pohlaví v rohu (nahrazuje rozlišení tvarem v AC5), zaoblená kolena čar (AC6: polohy karet a rozměry 150 × 72 beze změny, mění se jen kreslení), snubní kroužky, tečkovaný papírový podklad (má přednost před B3 a B6). Bez CSS `filter`.
- Závada od testera (AC8): detail má 330 px místo 352 px, protože `font-size: 15px` na `:root` zmenšil `rem`. Dialogy a pole hledání jsou ze stejné příčiny užší než v návrhu.
- R5: „Přidat osobu“ se přesune na první místo druhého řádku lišty, před hledání, a je od něj oddělené svislou čárou. Má přednost před AC4; seznam hledání nesmí vyjet z okna ani v 800 × 600 (AC13).
- R6: ikonky dostanou i tlačítka v detailu osoby (stejný styl jako R1, popisky zůstávají; bubliny se jmény příbuzných jen křížek).
- R7: snubní kroužky jen na čáře dvojice s vyplněným datem sňatku (`married`, stačí i rok nebo přibližné datum); ostatní dvojice mají jen obyčejnou čáru.
