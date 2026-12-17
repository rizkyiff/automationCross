# Automation (Web + Android) — WebdriverIO

Satu project WebdriverIO v9 (TypeScript + Mocha + Page Object) buat **Web** (browser desktop) dan **Android native** (Appium UiAutomator2). Laporan pakai Allure.

## Struktur

```
config/
  wdio.shared.conf.ts    # config bersama (framework, reporter, timeout, screenshot on fail)
  wdio.web.conf.ts       # capabilities browser
  wdio.android.conf.ts   # capabilities Appium + appium-service
test/
  pageobjects/
    base.page.ts         # helper umum (tap, type, textOf)
    web/                 # page object web
    android/             # screen object android
  specs/
    web/                 # spec web
    android/             # spec android
apps/                    # taruh .apk di sini (di-ignore git)
```

## Prasyarat

- Node.js 20+
- Web: Chrome/Edge/Firefox ter-install (driver didownload otomatis oleh WDIO)
- Android: Android SDK (`ANDROID_HOME`), JDK, Appium 2/3 + driver `uiautomator2`
  ```
  npm i -g appium
  appium driver install uiautomator2
  ```
- Emulator nyala atau device tercolok (`adb devices`)

## Setup

```
npm install
cp .env.example .env   # lalu sesuaikan
```

## Jalanin

| Command | Keterangan |
|---|---|
| `npm run test:web` | Web, browser kelihatan |
| `npm run test:web:headless` | Web headless |
| `npm run test:android` | Android native (Appium dijalankan otomatis) |
| `npm run test:api` | API tests (Vitest + Zod, hasil masuk ke Allure) |
| `npm run report` | Generate & buka Allure report |
| `npm run report:generate` | Generate Allure report ke `allure-report/` |
| `npm run report:publish` | Publish `allure-report/` ke branch `gh-pages` (preserve history) |
| `npm run typecheck` | Cek tipe TypeScript |

Jalanin satu spec aja: `npx wdio run ./config/wdio.web.conf.ts --spec ./test/specs/web/login.spec.ts`

## Ganti target

Contoh bawaan pakai [saucedemo.com](https://www.saucedemo.com) dan [WebdriverIO native demo app](https://github.com/webdriverio/native-demo-app). Buat app sendiri:

- **Web**: ubah `WEB_BASE_URL` di `.env`, ganti page object di `test/pageobjects/web`.
- **Android**: taruh APK di `apps/` dan set `ANDROID_APP_PATH`, atau set `ANDROID_APP_PACKAGE` + `ANDROID_APP_ACTIVITY` kalau app sudah ter-install. Cari locator pakai [Appium Inspector](https://github.com/appium/appium-inspector).

## Locator Android

Urutan preferensi: accessibility id (`~content-desc`) → resource-id (`id=com.app:id/foo`) → UiSelector (`android=new UiSelector().text("Login")`) → XPath (terakhir).

## Nambah platform (iOS / mobile web)

Bikin `config/wdio.<platform>.conf.ts` yang spread `sharedConfig`, set `specs` & `capabilities`, tambah script di `package.json`. Page object bisa share interface yang sama per platform.
