# Mebel sayti

Mijoz mebel, tosh va devor rangini rasmda sinab ko'radi va tanlaganini Telegram'da yuboradi.
Skroll qilganda xonalar va ranglar o'zi almashadi.

- `index.html`: butun sayt, kutubxonasiz (WebGL). Build kerak emas, ma'lumotlar bazasi kerak emas.
- **Buyurtma kimga borsin:** `index.html` ichidagi `const MASTER=''` ga ustaning Telegram nomi yoziladi (@ belgisiz).
- `img/<xona>.webp` asl rasm, `-material.webp` yong'oq yoki charm va qora marmar varianti,
  `-zona.webp` qaysi joy bo'yalishi (qizil: mebel, yashil: tosh, ko'k: devor yoki shift).
- Ranglar: `PAINT`, `WOOD`, `HIDE`, `STONE`, `WALL`. Skrolldagi ketma-ketlik: `STEPS`.

Vercel: Add New, Project, shu repo, Framework Preset "Other", Deploy.
Kompyuterda sinash: `python3 -m http.server`.
