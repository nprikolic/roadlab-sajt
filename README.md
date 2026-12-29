# roadlab-sajt

Homepage / landing za **roadlab.rs**. Čista statika (HTML/CSS, bez build koraka) —
servira je Caddy na serveru *boombox*.

## Fajlovi
- `index.html` — homepage (mesta za izmenu obeležena `EDIT ME` komentarima)
- `istrazivaci/index.html` — istraživači (7 kartica: ime, zvanje, kabinet, telefon, e-mail)
- `istrazivaci/slike/` — fotografije istraživača (kvadratni JPEG, ~640 px)
- `gcm/index.html` — stranica za preuzimanje GCM softvera (`EDIT ME`)
- `gcm/downloads/` — ovde idu fajlovi za preuzimanje (installer / `.zip`)
- `greben/index.html` — interaktivna stranica o prelasku preko grebena kod krovastog vitoperenja (srpski i engleski);
  namerno nije navedena na početnoj strani ni u navigaciji ostalih stranica
- `izohrone/` — interaktivne pešačke izohrone oko Građevinskog fakulteta (polazna tačka se bira na mapi);
  `network.json` i `network.bin` su podaci o mreži (OpenStreetMap) i moraju biti u istom folderu
- `style.css` — stilovi (bez frameworka); zajednička navigacija je na svakoj stranici
- `menu.js` — zatvaranje padajućeg menija „Alati"; nova alatka je još jedan `<li>` u meniju, na sve četiri stranice
  (`index.html`, `istrazivaci/`, `gcm/`, `greben/`)
- `maps/` — zajednički okvir za sve mape (MARWIS, mapa nezgoda, izohrone): `frame.js` (gornja traka, meni, panel, podloge,
  legenda), `frame.css` i Leaflet 1.9.4. Meni na mapama je lista na vrhu `frame.js`; nova alatka se dodaje i tamo.
  Kad se okvir promeni, povećati `?v=` u sve tri mape

## Lokalni pregled
Otvori `index.html` u browseru, ili posluži folder:
```
python -m http.server 8080
```
Napomena: linkovi `/marwis/` i `/crash-map/` rade tek na serveru (tamo žive MARWIS mapa i mapa
nezgoda, svaka iz zasebnog repoa); lokalno će biti 404, što je očekivano.

## Deploy (boombox)
Sajt se na server povlači kao i ostali — `sites/` na boombox-u je za svaki sajt
zaseban repo, kloniran preko HTTPS-a, a Caddy servira `roadlab.rs/` iz `/srv/roadlab-sajt`.

```
# jednokratno, na serveru:
git -C /opt/boombox/sites clone https://github.com/nprikolic/roadlab-sajt.git

# svaki naredni deploy:
git -C /opt/boombox/sites/roadlab-sajt pull
```
Caddy servira izmene odmah (statika, bez reload-a). Ruta `/marwis` ostaje iz svog repoa.
