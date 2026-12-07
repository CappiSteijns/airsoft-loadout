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

## Deployen met Portainer (Unraid)
1. Portainer > Stacks > Add stack > **Repository**.
2. Repository URL: de GitHub repo, Compose path: `docker-compose.yml`.
   Bij een private repo: zet Authentication aan met je GitHub-gebruikersnaam en een Personal Access Token (alleen leesrechten).
3. Deploy. De site draait op `http://<unraid-ip>:8088`.
4. Update van de code: open de stack en klik **Pull and redeploy** (vink "Re-pull image and redeploy" aan).

Poort of data-pad wijzigen kan in `docker-compose.yml`.

## Bediening
`1`-`3` operator, `Q`/`E` tab wisselen, pijltjes omhoog/omlaag door de items. Geluidseffecten via de SFX-knop.
