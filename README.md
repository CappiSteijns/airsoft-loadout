# Airsoft Squad Loadout

Interactief loadout-menu voor ons squad. Statische site (HTML/CSS/JS) in een nginx-container.

## Data aanpassen
Alles staat in `loadouts.json` in de data-map (op Unraid: `/mnt/user/appdata/airsoft-loadout/`).
Bij de eerste start wordt het voorbeeldbestand daar automatisch neergezet.

- Pas het bestand aan en ververs de pagina, opnieuw bouwen is niet nodig.
- Foto's: zet ze in `images/` in dezelfde map en verwijs ernaar met `"image": "images/m4.png"` (PNG met transparante achtergrond ziet er het best uit).
- Spelerfoto: `"photo": "images/viper.jpg"`. Squad-logo: `"logo": "images/logo.png"`.
- `type` bepaalt het icoon als er geen foto is: rifle, smg, sniper, lmg, shotgun, pistol, vest, helmet, optic, goggles, grenade, radio, medic, tool.
- `stats` zijn waardes van 0 tot 100 (balkjes), `details` is vrije tekst (key: waarde).
- `accent` is de kleur van de speler (hex).
- Check je JSON bij twijfel op jsonlint.com; een fout geeft een melding op de site.

## Operator toevoegen
Kopieer een blok in `players` en geef het een eigen `id`, `callsign` en `accent`. De site toont automatisch alle operators (toetsen 1-9).

## Operator-figuur en callouts
In het midden staat een gestileerde operator met lijnen naar alle items uit LOADOUT, GEAR en EXTRA'S.
- Waar een item op het lichaam wijst volgt uit `type`. Zelf kiezen kan met `"anchor"`: head, face, chest, shoulder, primary, optic, back, hip, belt, thigh, knee, feet.
  Precies plaatsen kan ook met coördinaten: `"anchor": [0.6, 0.35]` (x en y van 0 tot 1 binnen de figuur).
- Eigen foto in plaats van de figuur: `"figure": "images/cappi.png"` bij de speler. Gebruik een staande foto met transparante achtergrond in verhouding 1:2 (bijv. 600x1200). Zet dan bij de items een `anchor` met coördinaten.

## Foto's toevoegen
Zet de foto in `images/` in je data-map met de bestandsnaam die in `loadouts.json` bij `image` staat. Zolang een foto ontbreekt, toont de site het icoon.
Items zonder lijn naar de figuur (niet gedragen): battery, charger, gas, ammo, case, tool. Geef zo'n item een `anchor` als je toch een lijn wilt.

## Equippen en attachments
- Elk item heeft een equip-knop (✓ / +), ook met `SPATIE` voor het geselecteerde item. Uitgerust of niet zie je direct terug op de figuur.
- Standaard staat alles aan. Een item standaard uit zetten: `"equipped": false`.
- Wapens kunnen `attachments` hebben. Per type (optic, muzzle, grip, laser, mag, stock) kan er één tegelijk aan:
  ```json
  "attachments": [
    { "type": "optic", "name": "Red dot", "image": "images/reddot.png", "equipped": true, "mods": { "Precisie": 10, "Mobiliteit": -2 } }
  ]
  ```
  `mods` passen de stats-balkjes aan (groen = beter, rood = slechter).
- Wat je in de site equipt wordt per browser onthouden. De standaard komt uit het JSON-bestand en met "Reset loadout" ga je daar weer naar terug.
- Uitgeruste gear en attachments met een foto verschijnen als foto op de figuur; zonder foto wordt een lijntekening getoond.
- Wil je op de figuur een andere (bijgesneden) foto dan in de lijst? Zet die bij `figImage`, bijvoorbeeld alleen de helm zonder bril en masker.

## Deployen met Portainer (Unraid)
1. Portainer > Stacks > Add stack > **Repository**.
2. Repository URL: de GitHub repo, Compose path: `docker-compose.yml`.
   Bij een private repo: zet Authentication aan met je GitHub-gebruikersnaam en een Personal Access Token (alleen leesrechten).
3. Deploy. De site draait op `http://<unraid-ip>:8088`.
4. Update van de code: open de stack en klik **Pull and redeploy** (vink "Re-pull image and redeploy" aan).

Poort of data-pad wijzigen kan in `docker-compose.yml`.

## Bediening
`1`-`3` operator, `Q`/`E` tab wisselen, pijltjes omhoog/omlaag door de items. Geluidseffecten via de SFX-knop.
