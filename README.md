# Freight Compare — ETS2 & ATS

**English (US)** · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md)

An installable web app (PWA) that compares freight jobs from **Euro Truck Simulator 2** and **American Truck Simulator** and tells you which one pays the most **per real-world hour**.

> **Unofficial fan project.** Not affiliated with, endorsed by or connected to SCS Software. *Euro Truck Simulator 2* and *American Truck Simulator* are trademarks of their respective owners. This project does not use any official logos or artwork.

**Live app:** <https://hallen013.github.io/freight-compare/>

## 1. What it does

- Compare **1 to 5 trips** side by side (add and remove with the buttons).
- For each trip, enter the **distance**, the **freight value** and the **cargo weight**. Optionally add the **distance to the cargo** (the empty drive before you pick it up), which counts as extra time and fuel.
- Estimates the **real time** of each trip as `fixed time + distance × pace of its weight class` (Light, Medium, Heavy, Super heavy). Heavier cargo is slower, so the weight matters.
- Shows, per trip: total real time, value per km (or mile) and **value per real hour** (the main metric).
- **Calibrate with your own stopwatch:** time one real trip and the app learns your pace for that weight class.
- **Optional fuel:** enter average consumption and fuel price to also get fuel used, fuel cost, profit, profit per km/mile and **profit per real hour**.
- Highlights the most profitable trip and ranks all options.
- Interface in **Portuguese (Brazil), English (US) and Spanish**. The device language is used on first launch (English if it is none of the three).
- **Metric** (km, liters, km/L, tonnes) or **imperial** (miles, US gallons, mpg, pounds) units; currency symbol **€** or **US$**.
- Installs like a normal app and works **100% offline**. A banner tells you when a new version is available. Your trips and settings are saved on your device only (nothing is sent anywhere).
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

1. **Fill in the trips.** For each job, type the distance, the freight value and the cargo weight (all shown in the job screen). Trips missing one of these are shown as incomplete and left out of the comparison. If the cargo is far from you, fill in the optional *Distance to the cargo*.
2. **Check the weight class.** Each trip shows its class as a badge:

   | Class | Cargo weight | Default pace (real time, on top of the fixed time) |
   |---|---|---|
   | Light | under 15 t | 2.57 min per 100 km |
   | Medium | 15 t to under 25 t | 4.33 min per 100 km |
   | Heavy | 25 t to under 40 t | 4.90 min per 100 km |
   | Super heavy | 40 t or more | 5.18 min per 100 km (**estimated**, not measured) |

   In imperial units the same limits are shown in pounds (converted from tonnes).
3. **Set your own pace (recommended).** The default values are the author's (see section 4) and yours will probably differ. In any trip card, press **Calibrate with this trip**, type the real time from your stopwatch and press **Save as my pace**. Start the stopwatch when you drive off with the trailer attached and stop it near the parking spot. Do **not** include the drive to the cargo. The pace of that weight class is updated (several calibrations of the same class are averaged). You can also type a pace directly in *Settings → Real time*, and **Restore** brings back the author's value.
4. **Fixed time per trip** (default 5 min): the real minutes that do not depend on distance, such as leaving the yard, slow city stretches and parking. Change it in *Settings → Real time*.
5. **Choose language, units and currency** in *Settings*. The currency only changes the symbol. Changing units changes the labels but does **not** convert the numbers already typed, so re-enter the values when you switch. Fuel values are remembered separately for each unit system.
6. **Add fuel (optional).** Fill in **both** the average consumption and the fuel price. If either is empty, the comparison uses the freight value only.
7. **Read the results.**
   - **Total real time** = fixed time + distance × pace of the weight class + distance to the cargo × Light pace.
   - **Value per km/mile** = freight value ÷ distance.
   - **Value per real hour** = freight value ÷ total real time in hours.
   - With fuel: **fuel used** = (distance + distance to the cargo) ÷ consumption (km/L in metric, mpg in imperial); **fuel cost** = fuel used × price; **profit** = freight value − fuel cost; and the profit per km/mile and **profit per real hour**.
   - The ranking uses *profit per real hour* when fuel is filled in, and *value per real hour* otherwise. The best trip gets a green highlight.

A negative profit is shown in red.

## 4. Author's reference values

The default paces are the author's own measurements, not official game data:

- **Game:** Euro Truck Simulator 2.
- **Method:** one real trip per weight class (Light, Medium and Heavy), in Germany. The stopwatch ran from the moment the truck started moving with the trailer attached until it reached the parking area. The fixed time was subtracted before computing the pace per km, so a measurement on one trip length can be applied to other lengths.
- **Fixed time (5 min):** measured on a short job. Ports may inflate it slightly.
- **Driving style:** aggressive. Fines were turned off, and the author ran red lights, used the shoulder, drove well above the speed limit and used fast travel to the cargo. Players who drive normally will take longer than these values suggest.
- **Super heavy (40 t or more):** not measured. The value is extrapolated from the other three classes and is shown as *estimated*.
- **Sample size:** a single trip per class, so treat the values as indicative and calibrate with your own stopwatch.
- **Limits:** the 15, 25 and 40 t limits come from the author's observation of the game (it starts treating cargo as heavy at 25 t). They were converted to pounds for imperial units and **not verified in American Truck Simulator**.

## 5. Publish your own copy on GitHub Pages

1. Sign in to GitHub and click **Fork** on this repository (or create a new public repository and upload all these files to its root).
2. In your repository, open **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **Deploy from a branch**. Select branch **main** and folder **/ (root)**, then click **Save**.
4. Wait one or two minutes. Your app will be at `https://YOUR-GITHUB-USER.github.io/REPOSITORY-NAME/`.
5. If you change any file later, also increase `CACHE_VERSION` at the top of `sw.js` (for example `v1.1.0` → `v1.1.1`). Otherwise installed copies keep using the old files. Once you do, users see a **"new version available"** banner and update with one tap.

To add a language: copy `locales/en-US.js`, translate the values (not the keys), then add the new language to the `SUPPORTED` list in `js/app.js` and the `<select id="setLang">` in `index.html`, load the file in `index.html`, and add it to `APP_FILES` in `sw.js`.

## Repository contents

`index.html` · `css/style.css` · `js/calc.js` (calculations) · `js/app.js` (interface) · `locales/` (texts per language) · `manifest.webmanifest` · `sw.js` (offline and updates) · `icons/`

## License

[MIT](LICENSE) © hallen013
