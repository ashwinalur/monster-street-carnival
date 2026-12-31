# Putting Monster Street Carnival on the App Store

The game is a self-contained web app (one `index.html`, no server, no network calls). For the
App Store it is wrapped with [Capacitor](https://capacitorjs.com), which puts the same page in a
native iPhone/iPad app, and Google AdMob shows the ads. Everything below is set up for a **4+**
rating in the ordinary **Games** section, not the Kids Category (see "Why not the Kids Category").

## 1. Build the app

`python3 src/build.py` writes three versions of the page:

| Output | What it is |
|---|---|
| `src/carnival-arcade.html` | the single-file version (loads Google Fonts) |
| `index.html` + `sw.js` | the installable web version on GitHub Pages, works offline, no ads |
| `www/` | the iPhone/iPad app version: no service worker, room for the notch, ads on |

Needs a Mac with the current Xcode (the App Store requires the latest SDK), Node 22+, and the steps below. (No Mac: see "Building without a Mac".)

```sh
npm install
npm run ios:add      # first time only: creates ios/ (commit it)
npm run ios:sync     # after every change to src/
npm run ios:open     # opens Xcode
```

In Xcode, open `App/App/Info.plist` (or the Info tab) and add:

```xml
<key>GADApplicationIdentifier</key>
<string>ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY</string>  <!-- your AdMob app ID; Google's test app ID is ca-app-pub-3940256099942544~1458002511 -->
<key>SKAdNetworkItems</key>
<array><dict><key>SKAdNetworkIdentifier</key><string>cstr6suwn9.skadnetwork</string></dict></array>
<key>ITSAppUsesNonExemptEncryption</key>
<false/>
```

Do **not** add `NSUserTrackingUsageDescription`: the app never asks to track, and that key would
make App Review expect a tracking prompt.

Then in Xcode: set the Team (your Apple Developer account), keep the bundle ID
`com.ashwinalur.monsterstreetcarnival` or change it in `capacitor.config.json` first, set version
1.0 build 1, add the 1024×1024 app icon, then Product > Archive > Distribute App > App Store Connect.

**App icon:** the repo has a 512×512 icon. The App Store needs 1024×1024 with no transparency.
Make the icon again at 1024 (scaling the 512 up looks soft), then
`npx @capacitor/assets generate --ios` from a file at `assets/icon.png`.

### Building without a Mac

A cloud Mac service can build and upload it from this GitHub repo: Codemagic and Ionic Appflow
both support Capacitor apps, and both sign with an App Store Connect API key you create in
App Store Connect > Users and Access > Integrations. Xcode Cloud needs Xcode on a Mac to set up,
so it doesn't help here. The `ios/` folder still has to be created once (`npm run ios:add`) and
committed, which the cloud build can also do as its first step.

## 2. Ads

`src/ads.js` sets this up, and only runs inside the iPhone/iPad app:

- Every request is tagged **child-directed** (COPPA) and **under the age of consent** (GDPR), so
  Google sends no advertising ID, shows no personalized or remarketing ads, and calls no
  third-party trackers. `npa` (non-personalized) is also set on every request.
- Max ad content rating **G**. The app never shows the tracking (ATT) prompt.
- A banner sits at the bottom of the **midway only**. It steps aside for every pop-up and never
  shows over a game, the drawing board, the food stands or the grown-ups corner.
- A full-screen ad shows only when a child goes back to the midway from a game, not in the first
  5 minutes of play, and at most once every 5 minutes. Music and read-aloud pause while it shows.
- Grown-ups corner > About the ads: "Report an ad" (App Store guideline 2.5.18 requires a way to
  report ads) and a link to the privacy page.

Before release, in `src/ads.js` fill in `banner`, `inter` and `report`, set `testing:false`,
then `npm run ios:sync`. Until then Google's public test ads show.

In the AdMob console (admob.google.com):
1. Add the app (iOS). Copy the **app ID** into Info.plist and create one **Banner** and one
   **Interstitial** ad unit; copy their IDs into `src/ads.js`.
2. Blocking controls > Sensitive categories: block everything you wouldn't show a 5-year-old
   (the G rating already removes most). Consider blocking "Dating", "Gambling", "Politics", "Religion".
3. App settings > Content rating / "Designed for families": mark it as child-directed in the
   console too, so it matches the code.
4. Payments: add your tax info (W-9) and bank account. Ad money is paid by Google, not Apple.

**Revenue:** child-directed ads earn noticeably less than personalized ads. That's the price of
doing this legally for an app whose players are 4 to 10.

### Why not the Kids Category

Guidelines 1.3 and 5.1.4 say Kids Category apps "should not include third-party analytics or
third-party advertising", and allow contextual ads only from services that publicly document
**human review of every ad creative** for kids. AdMob is not such a service, and apps in the Kids
Category with AdMob have been rejected. Kids-certified ad networks exist, but earn little.

Listing in Games > Family at 4+ keeps AdMob allowed. Because the game is plainly made for young
children, COPPA still applies, which is why every request is child-directed. Two side effects of
not being in the Kids Category: don't use "for kids" or "for children" in the name, subtitle or
keywords (guideline 2.3.8 reserves them), and the store won't show it in the Kids section.

### Meowdoku, for comparison

Meowdoku! (Oakever Games) is rated **13+**, not 4+, and its privacy label says it uses
identifiers to track. That's the opposite of what this app needs, so it isn't a model to copy for
a 4+ game for young kids.

## 3. Age rating answers (App Store Connect > App Information > Age Rating)

| Question | Answer | Why |
|---|---|---|
| Parental controls | Yes | Grown-ups corner, behind a sum: play-time limit, sound, calm mode, start over |
| Age assurance | No | |
| Unrestricted web access | No | No browser in the app |
| User-generated content | No | Monster names and drawings stay on the device, nobody else sees them |
| Messaging and chat / Social media / Shared location | No | |
| Advertising | Yes | Banner and interstitial ads |
| Profanity, horror/fear, alcohol/drugs, dating | None | Friendly monsters |
| Medical or wellness | None | |
| Sexuality or nudity | None | |
| Cartoon or fantasy violence | None (see note) | Bop-a-monster and the dunk tank are carnival games; nothing gets hurt |
| Realistic violence, guns or weapons | None | Balloon darts pop balloons |
| Gambling | None | |
| Simulated gambling | None | No betting: every game is free and always pays tickets |
| Contests | None | |
| Loot boxes | No (see note) | Capsules, chests and claw machines cost earned tickets only; no real money; odds shown |

Notes:
- **Cartoon violence:** answering "Infrequent" makes it 9+. "None" is a fair reading, since the
  monsters pop back up unharmed.
- **Loot boxes:** Apple defines them as randomized items "for purchase" and doesn't say whether
  earned tickets count. With no real-money purchases, "No" is the honest reading. If App Review
  disagrees, the rating becomes 9+ (16+ in Australia).
- Kids Category / "Made for Kids": **No.**

## 4. App Privacy answers (App Store Connect > App Privacy)

"Do you or your third-party partners collect data from this app?" **Yes** (the AdMob SDK does;
the game itself collects nothing). For each data type below: **not linked to the user**,
**not used for tracking**.

| Data type | Purposes |
|---|---|
| Location > Coarse location (from IP address) | Third-party advertising |
| Identifiers > Device ID (app-scoped identifier; no advertising ID is sent) | Third-party advertising, Analytics |
| Usage data > Product interaction | Third-party advertising, Analytics |
| Usage data > Advertising data | Third-party advertising, Analytics |
| Diagnostics > Crash data, Performance data | Third-party advertising, Analytics, App functionality |

Check these against Google's current list at
developers.google.com/admob/ios/privacy/data-disclosure before you submit, since you are the one
declaring them.

**Privacy policy URL:** https://ashwinalur.github.io/monster-street-carnival/privacy.html
(`privacy.html` in this repo; it goes live on GitHub Pages once merged to `main`. Replace
`CONTACT_EMAIL` first.)

## 5. Store listing drafts

- **Name (30):** Monster Street Carnival
- **Subtitle (30):** Carnival games, rides & prizes
- **Category:** Games, primary Family, secondary Casual
- **Keywords (100):** carnival,arcade,monster,ring toss,claw machine,roller coaster,toddler,preschool,funfair,prize
- **Promotional text (170):** Win golden tickets at 15 carnival games and rides, ride a loop coaster, build your own monster and fill your toy book. Works offline, no accounts.
- **Description:**

  Step right up to Monster Street Carnival!

  Play carnival games, win golden tickets and spend them on rides, snacks and surprise toys.

  GAMES: ring toss, bop-a-monster, duck pond, spin the wheel, dino jumper, balloon darts, roll-a-ball, high striker and the dunk tank.

  RIDES: a first-person loop coaster, a Ferris wheel with fireworks and bumper cars.

  SURPRISES: claw machines, capsules and treasure chests, with 24 toys to collect in your sticker-style book.

  MAKE AND PLAY: design your own monsters, take photo-booth pictures, draw on the drawing board and eat your way through the food court.

  FOR GROWN-UPS
  • Every game is free and always pays tickets. There's nothing to buy with real money.
  • A grown-ups corner, behind a quick sum, has a daily play-time limit, volume and a calm mode.
  • Read-aloud helps children who are still learning to read.
  • Ads are set up for children: rated G, never personalized, no tracking. A full-screen ad shows at most once every five minutes, only between games.
  • Works offline. Progress is saved on the device only.

- **Support URL:** the privacy page above (it has the contact address), or a page of your own.
- **Copyright:** 2027 and your name or company name.
- **Screenshots:** iPhone 6.9" (1320×2868 or 2868×1320) is required; if the app runs on iPad, 13"
  (2064×2752) too. Take them in the Xcode Simulator. To skip iPad screenshots, set the target to
  iPhone only in Xcode (General > Supported Destinations).

**App Review notes (draft):**

> Monster Street Carnival is an offline carnival arcade game for young children. There are no
> accounts, no sign-in and no in-app purchases; tickets are earned by playing. The grown-ups
> corner (padlock button, top right) is behind a multiplication question. Ads come from Google
> AdMob with child-directed treatment, under-age-of-consent tagging, non-personalized requests
> and a G max content rating; the app does not request tracking permission. "Report an ad" is in
> the grown-ups corner under "About the ads".

## 6. Your checklist

These are yours to do; I can't sign in, accept agreements or submit for you.

1. Enroll in the Apple Developer Program (developer.apple.com/programs, US$99/year) and accept
   its agreement. A free app needs only the free-apps agreement that comes with it; Apple's Paid
   Apps agreement, tax and banking forms are needed only for paid apps or in-app purchases.
2. Create an AdMob account, add the app and two ad units, set child-directed in the console, and
   fill in AdMob's payment and tax forms.
3. Put the AdMob IDs and your contact email into `src/ads.js` and `privacy.html`, set
   `testing:false`, and merge this PR so the privacy page goes live.
4. Build on a Mac (or a cloud build service), add the Info.plist keys and the 1024 icon, archive
   and upload.
5. In App Store Connect: create the app, paste the listing, upload screenshots, answer the age
   rating and App Privacy questions, add the privacy policy URL and review notes.
6. Test the TestFlight build on a real iPhone: ads show only on the midway, tickets and toys
   stay after closing the app, sound works with the silent switch on and off.
7. Press Submit for Review.
