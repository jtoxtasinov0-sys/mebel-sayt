# Mebel sayti

Mijoz mebel, tosh va devor rangini rasmda sinab ko'radi va tanlaganini Telegram'da yuboradi.
Skroll qilganda eski xona ta'mirlanadi, mebellar birma-bir joyiga tushadi, keyin rangi almashadi.

- `index.html`: butun sayt, kutubxonasiz (WebGL). Build kerak emas, ma'lumotlar bazasi kerak emas.
- **Buyurtma kimga borsin:** `index.html` ichidagi `const MASTER=''` ga ustaning Telegram nomi yoziladi (@ belgisiz). Instagram havolasi sahifa oxirida.
- `img/<xona>.webp` asl rasm, `-material.webp` yong'oq yoki charm va qora marmar varianti,
  `-zona.webp` qaysi joy bo'yalishi (qizil: mebel, yashil: tosh, ko'k: devor yoki shift).
- `-eski.webp` ta'mirdan oldingi xona, `-bosh.webp` ta'mirlangan bo'sh xona, `-orqa.webp` oldingi mebelsiz xona,
  `-qism.webp` har mebelning chegarasi. Mebel qayerdan tushishi: `FALL`, navbati: `TURN`.
- `-kok.webp` "Oldin va keyin" bo'limidagi ko'k mebelli yangi xona.
- `-tun.webp` kechki ko'rinish, `ichi-*.webp` mebel ichining yaqin rasmlari.
- Tayyor to'plamlar: `LOOKS`, rasmlari `img/toplam-<raqam>.webp`.
  `-orqa-zona.webp` orqa mebelning bo'yaladigan joyi.
- Kirish sahnasi: `kirish-xona.webp` bo'sh xona, `kirish-*.webp` har mebel alohida qatlam, `kirish-tayyor.webp` tayyor rasm.
- Sayt palitrasi: `:root` ichida (`--bg` qaymoq, `--acc` ko'k, `--deep` to'q ko'k).
- Ranglar: `PAINT`, `WOOD`, `HIDE`, `STONE`, `WALL`. Skrolldagi ketma-ketlik: `STEPS`.

Vercel: Add New, Project, shu repo, Framework Preset "Other", Deploy.
Kompyuterda sinash: `python3 -m http.server`.
