# Datový model

> Stav: návrh, ještě neimplementováno. Při změně zvyš `version` a popiš migraci.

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
- Datum je text a smí být neúplné (`1921`, `1921-05`, `1921-05-02`, `about 1890`). Nepoužívat `Date`.
- Id jsou neprůhledné řetězce, generují se v aplikaci, nikdy se nepřepoužívají.
- Šifrovaný soubor: hlavička (magic, verze formátu, KDF parametry, sůl, IV) + ciphertext; podrobnosti doplnit při implementaci.
