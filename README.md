# Coș și mese

Aplicație web instalabilă pentru cumpărături și mese pe săptămână: alegi produsele, le bifezi în coș, apoi alegi mesele și vezi rețetele.

- `public/index.html`: toată aplicația (produse, rețete, stil și cod)
- `public/sw.js`: funcționarea fără internet
- `netlify/functions/ai.mts`: citește bonul și face rețete din ce ai acasă, prin Netlify AI Gateway
- `supabase/migrations`: baza de date
- `netlify.toml`: publicarea pe Netlify, cu descărcarea pozelor (`scripts/poze.mjs`)

Datele se păstrează pe telefon. Cu un cod personal se sincronizează în Supabase (proiectul `cos-si-mese`). Baza de date ține doar amprenta codului, iar tabelele nu sunt accesibile direct. Cererile AI cer codul și sunt limitate la 10 bonuri pe zi și 30 de seturi de rețete pe lună.

Fiecare publicare pe `main` consumă 15 credite Netlify. Pentru probe se folosește un pull request, care are previzualizare gratuită.

Pozele rețetelor vin de pe Wikimedia Commons; autorii și licențele sunt în aplicație, la Rețete.
