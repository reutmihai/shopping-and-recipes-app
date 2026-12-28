# Coș și mese

Aplicație web instalabilă pentru cumpărături și mese pe săptămână: alegi produsele, le bifezi în coș, apoi alegi mesele și vezi rețetele.

- `index.html`: toată aplicația (produse, rețete, stil și cod)
- `sw.js`: funcționarea fără internet
- `manifest.webmanifest` și iconițele: instalarea pe telefon
- `netlify.toml`: publicarea pe Netlify, fără pas de build

Datele se păstrează pe telefon. Opțional, cu un cod personal, se sincronizează în Supabase (proiectul `cos-si-mese`). Baza de date ține doar amprenta codului, iar tabelul nu e accesibil direct: totul trece prin funcțiile din `supabase/migrations`.
