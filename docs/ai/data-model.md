# Datový model

> Stav: typy jsou v `src/model/types.ts`; čtení a ukládání souboru zatím není. Při změně zvyš `version` a popiš migraci.

```json
{
  "version": 1,
  "persons": [
    { "id": "p1", "firstName": "Jan", "lastName": "Novák", "sex": "M",
      "birth": { "date": "1921", "place": "Brno" },
      "death": { "date": "1990-05-02", "place": "Praha" },
      "occupation": "", "notes": "" }
  ],
  "unions": [
    { "id": "u1", "partners": ["p1", "p2"], "married": "1946",
      "children": [{ "id": "p3", "type": "biological" }] }
  ]
}
```

- Osoby a partnerství jsou oddělené (více sňatků, nevlastní sourozenci, adopce – `type`: `biological` | `adopted` | `step`).
- U osoby je povinné jen `id`; ostatní pole smějí chybět nebo být prázdná.
- `sex` je `M`, `F`, nebo chybí.
- `unions[].partners` má 1 nebo 2 id; 1 znamená, že druhý rodič není znám.
- Tatáž osoba smí být dítětem ve dvou partnerstvích (biologickém a adoptivním).
- Typ dítěte `step` se zatím nepoužívá (nevlastní vztahy vyplývají z partnerství); upřesní story 006. Zobrazuje se plnou čarou.
- Datum je text a smí být neúplné (`1921`, `1921-05`, `1921-05-02`, `about 1890`). Nepoužívat `Date`.
- Id jsou neprůhledné řetězce, generují se v aplikaci, nikdy se nepřepoužívají.
- Šifrovaný soubor: hlavička (magic, verze formátu, KDF parametry, sůl, IV) + ciphertext; podrobnosti doplnit při implementaci.
