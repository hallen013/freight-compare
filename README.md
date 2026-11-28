# Freight Compare — ETS2 & ATS

**English (US)** · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md)

An installable web app (PWA) that compares freight jobs from **Euro Truck Simulator 2** and **American Truck Simulator** and tells you which one pays the most **per real-world hour**.

> **Unofficial fan project.** Not affiliated with, endorsed by or connected to SCS Software. *Euro Truck Simulator 2* and *American Truck Simulator* are trademarks of their respective owners. This project does not use any official logos or artwork.

**Live app:** `https://hallen013.github.io/freight-compare/` (replace with your own address after publishing)

## 1. What it does

- Compare **1 to 5 trips** side by side (add and remove with the buttons).
- For each trip, enter the **distance**, the **freight value** and the **in-game travel time** (hours and minutes). Optionally add the **in-game time to reach the cargo**, which is included in the total time.
- Converts in-game time to real time with an adjustable **time scale** (default: 4 real seconds = 1 game minute).
- Shows, per trip: total real time, value per km (or mile) and **value per real hour** (the main metric).
- **Optional fuel:** enter average consumption and fuel price to also get fuel used, fuel cost, profit, profit per km/mile and **profit per real hour**.
- Highlights the most profitable trip and ranks all options.
- Interface in **Portuguese (Brazil), English (US) and Spanish**. The device language is used on first launch (English if it is none of the three).
- **Metric** (km, liters, L/100 km) or **imperial** (miles, US gallons, mpg) units; currency symbol **€** or **US$**.
- Installs like a normal app and works **100% offline**. Your trips and settings are saved on your device only (nothing is sent anywhere).
- Plain HTML, CSS and JavaScript: no framework, no server, no build step.

## 2. How to install

Open the live app address in your browser first, then:

### Windows — Microsoft Edge
1. Open the app address in Edge.
2. Click the **install icon** at the right end of the address bar, or open the **… menu → Apps → Install this site as an app**.
3. Confirm with **Install**. The app opens in its own window and can be pinned to the Start menu or taskbar.

### Windows — Google Chrome
1. Open the app address in Chrome.
2. Click the **install icon** at the right end of the address bar, or open the **⋮ menu → Cast, save and share → Install page as app…** (the wording varies slightly between Chrome versions).
3. Confirm with **Install**. The app opens in its own window, like the Windows Calculator.

### Android — Chrome
1. Open the app address in Chrome.
2. Tap the **⋮ menu → Install app** (or **Add to Home screen**), then confirm.
3. Open it from your home screen or app drawer.

### iPhone / iPad — Safari
1. Open the app address in **Safari**.
2. Tap the **Share** button, then **Add to Home Screen**.
3. Tap **Add**. Launch it from the new icon on your Home Screen.

After the first load the app works without an internet connection.

## 3. How to use

1. **Fill in the trips.** For each job, type the distance, the freight value and the in-game travel time. If you also want to count the time to drive to the cargo, fill in the optional *Time to the cargo* field. Trips missing a required field are shown as incomplete and left out of the comparison.
2. **Change the language** in *Settings → Language*.
3. **Adjust the time scale** in *Settings → Time scale*: how many real seconds equal 1 game minute. The default is 4. To calibrate it for your own game, time how many real seconds one in-game minute takes and type that number.
4. **Choose units and currency.** Metric uses km, liters and L/100 km; imperial uses miles, US gallons and mpg. The currency only changes the symbol shown. Changing units changes the labels but does **not** convert the numbers already typed, so re-enter the distances when you switch. Fuel values are remembered separately for each unit system.
5. **Add fuel (optional).** Fill in **both** the average consumption and the fuel price. If either is empty, the comparison uses the freight value only.
6. **Read the results.**
   - **Total real time** = (travel time + time to the cargo) × time scale.
   - **Value per km/mile** = freight value ÷ distance.
   - **Value per real hour** = freight value ÷ total real time in hours.
   - With fuel: **fuel used** = distance × consumption (metric) or distance ÷ mpg (imperial); **fuel cost** = fuel used × price; **profit** = freight value − fuel cost; and the profit per km/mile and **profit per real hour**.
   - The ranking uses *profit per real hour* when fuel is filled in, and *value per real hour* otherwise. The best trip gets a green highlight.

Notes: fuel is calculated from the freight distance only (the drive to the cargo adds time but no distance). A negative profit is shown in red.

## 4. Publish your own copy on GitHub Pages

1. Sign in to GitHub and click **Fork** on this repository (or create a new public repository and upload all these files to its root).
2. In your repository, open **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **Deploy from a branch**. Select branch **main** and folder **/ (root)**, then click **Save**.
4. Wait one or two minutes. Your app will be at `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`.
5. If you change any file later, also increase `CACHE_VERSION` at the top of `sw.js` (for example `v1` → `v2`). Otherwise installed copies keep using the old files.

To add a language: copy `locales/en-US.js`, translate the values (not the keys), then add the new language to the `SUPPORTED` list and the `<select id="setLang">` in `index.html`, load the file in `index.html`, and add it to `APP_FILES` in `sw.js`.

## Repository contents

`index.html` · `css/style.css` · `js/calc.js` (calculations) · `js/app.js` (interface) · `locales/` (texts per language) · `manifest.webmanifest` · `sw.js` (offline) · `icons/`

## License

[MIT](LICENSE)
