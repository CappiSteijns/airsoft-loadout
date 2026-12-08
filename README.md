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

## Indeling
- Links de profielkaart van de operator (callsign, rol, stats zoals gear-waarde, en hoeveel items er uitgerust zijn).
- In het midden drie tabs:
  - **WAPENS**: de gunsmith over de hele breedte. Het wapen staat groot in het midden, met dunne lijnen naar een kaartje per attachment-slot (een + betekent leeg). Klik op een kaartje om in het zijpaneel een attachment te kiezen. Rechtsonder de stats, onderaan wissel je van wapen en open je de specs.
  - **GEAR** en **EXTRA'S**: een inventory met kaarten (foto, naam, prijs, aan/uit-schakelaar).
- Rechts de details van het geselecteerde item: stats, attachments, specs, aankoopdatum en prijs.

## 3D bekijken
- Bij geweren (type `rifle`) opent de gunsmith standaard in 3D. Je kunt het wapen met de muis of je vinger ronddraaien; met **FOTO** ga je terug naar de foto.
- Het 3D-model is "M4 Assault Rifle" van ParaBellis (Sketchfab, CC BY-NC 4.0: alleen niet-commercieel gebruik, met naamsvermelding; die staat in de 3D-weergave). Staat er "bronze" in de naam of notes, dan worden de upper en handguard brons.
- Attachments die je in de gunsmith aanzet, verschijnen als echt 3D-model op het wapen: red dot of ACOG (optic), demper (muzzle), SureFire M600 (flashlight), Magpul AFG of verticale grip (grip). Welk model een attachment krijgt staat in `"model3d"` (`reddot`, `acog`, `suppressor`, `m600`, `afg`, `foregrip`); zonder dat veld kiest de site op naam.
- De attachment-modellen zijn CC BY 4.0 (makers in `site/models/CREDITS.txt` en in de 3D-weergave).
- Achter het wapen staat een wandplank met de rest van de kit: alle gear en extra's die aan staan (equipped) en een foto hebben (PNG met transparante achtergrond werkt het mooist). Zet een item uit en het verdwijnt van de plank.
- 3D uitzetten voor één wapen: `"model": false`.

## Attachments op het wapen
- Een attachment met foto wordt op de wapenfoto gezet. Gebruik zijaanzichten met een transparante achtergrond.
- Wil je op het wapen een andere (bijgesneden) foto dan in de lijst? Zet die bij `figImage`.
- Waar een attachment komt, staat bij het wapen onder `mounts`, in pixels van de wapenfoto: `[x, y, breedte, hoogte]`.
  Negatieve y betekent boven de foto (bijv. een optic op de rail). Zonder `mounts` gebruikt de site een standaardplek voor een AR-achtig wapen.
  ```json
  "mounts": { "optic": [330, -31, 130, 87], "muzzle": [866, 52, 168, 50], "laser": [668, 61, 150, 35] }
  ```
- Attachments met "(standaard)" in de naam zitten al op de wapenfoto en worden niet extra getekend.
- Een flashlight (type `laser` met light/lamp/flash in de naam) geeft een lichtbundel.

## Foto's toevoegen
Zet de foto in `images/` in je data-map met de bestandsnaam die in `loadouts.json` bij `image` staat. Zolang een foto ontbreekt, toont de site een icoon.
Foto's met een transparante achtergrond (PNG) zien er het mooist uit.

## Equippen en attachments
- Elk item heeft een schakelaar en een EQUIP-knop bij de details, ook met `SPATIE`.
- Standaard staat alles aan. Een item standaard uit zetten: `"equipped": false`.
- Wapens kunnen `attachments` hebben. Per type (optic, muzzle, grip, laser, mag, stock) kan er één tegelijk aan:
  ```json
  "attachments": [
    { "type": "optic", "name": "Red dot", "image": "images/reddot.png", "equipped": true, "mods": { "Precisie": 10, "Mobiliteit": -2 } }
  ]
  ```
  `mods` passen de stats-balkjes aan (groen = beter, rood = slechter).
- Wat je in de site equipt wordt per browser onthouden. Met "↺ Standaard loadout" ga je terug naar wat in het JSON-bestand staat.

## Deployen met Portainer (Unraid)
1. Portainer > Stacks > Add stack > **Repository**.
2. Repository URL: de GitHub repo, Compose path: `docker-compose.yml`.
   Bij een private repo: zet Authentication aan met je GitHub-gebruikersnaam en een Personal Access Token (alleen leesrechten).
3. Deploy. De site draait op `http://<unraid-ip>:8088`.
4. Update van de code: open de stack en klik **Pull and redeploy** (vink "Re-pull image and redeploy" aan).

Poort of data-pad wijzigen kan in `docker-compose.yml`.

## Bediening
`1`-`3` operator, `Q`/`E` tab wisselen, pijltjes omhoog/omlaag door de items. Geluidseffecten via de SFX-knop.
