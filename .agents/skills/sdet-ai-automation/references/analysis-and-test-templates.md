# Templates & Checklists — Senior AI Engineer + SDET

Gunakan template di bawah ini sebagai struktur output saat menganalisa fitur, mendokumentasikan API, menyusun skenario testing, dan melakukan audit upgrade.

---

## 1. Feature & Risk Analysis Summary

```markdown
### Analisa Fitur: <Nama Fitur>
- **Tujuan & Scope Platform**: Web / Mobile Web / Android Native / API
- **Alur Utama**: <Precondition -> Action -> Expected State>
- **Aturan Bisnis & Batasan**: <Validasi, role, lockout, rate limit, session TTL>
- **Risiko Utama**: <Apa yang paling kritis jika rusak di production>
- **Strategi Test Pyramid**:
  - **API Layer**: <skenario yang lebih cepat & stabil dites di API>
  - **UI Layer (E2E)**: <critical path & interaksi visual yang wajib lewat UI>
  - **Hybrid (API + UI)**: <setup data / bypass auth via API, verifikasi via UI atau sebaliknya>
```

---

## 2. API Contract Discovery Table

```markdown
### API Terkait Fitur

| Flow / Action | Method | Endpoint | Auth / Headers | Request Key Fields | Success Response | Error Responses |
|---|---|---|---|---|---|---|
| Login | POST | `/api/v1/auth/login` | `Content-Type: application/json` | `email`, `password` | `200` (`accessToken`, `user`) | `400` validation, `401` invalid creds, `423` locked, `429` rate limit |
| Get Profile | GET | `/api/v1/me` | `Authorization: Bearer <token>` | - | `200` (`id`, `role`) | `401` expired/missing token |
```

**Hal yang wajib dicek saat ambil API:**
- Token/session disimpan di mana (`HttpOnly` cookie vs `localStorage` vs Android Keystore)?
- Apakah ada CSRF token, captcha, device fingerprint, atau OTP yang memengaruhi automation?
- Apakah ada endpoint untuk **create/reset/delete test user** agar test bisa *self-contained*?
- Apakah error code & payload konsisten antara Web dan Mobile?

---

## 3. Cross-Platform Test Scenario Matrix

```markdown
| ID | Priority | Type | Platform | Layer | Scenario | Precondition | Steps | Expected UI | Expected API / State |
|---|---|---|---|---|---|---|---|---|---|
| TC-01 | P0 | Positive | Web, MWeb, Android | UI+API | Login kredensial valid | User aktif | Input email & password valid -> submit | Redirect ke Home/Dashboard, nama user tampil | `POST /login` -> `200`, token tersimpan |
| TC-02 | P0 | Negative | Web, MWeb, Android | UI+API | Password salah | User aktif | Input email valid & password salah -> submit | Error message tampil, tetap di halaman login | `POST /login` -> `401`, tidak ada token tersimpan |
| TC-03 | P1 | Negative | Web, MWeb, Android | UI | Field kosong | Halaman login | Klik submit tanpa isi input | Validasi inline muncul di field wajib | Request login tidak terkirim (client validation) |
| TC-04 | P1 | Negative | Web, MWeb | UI+Mock | Backend error 500 | Mock `POST /login` -> `500` | Submit kredensial valid | Error fallback user-friendly, tidak crash/blank | `POST /login` -> `500`, tombol kembali enabled |
| TC-05 | P1 | Security | API / Web | API | Rate limit brute force | User aktif | Kirim >N kali password salah | Pesan too many attempts tampil | `429 Too Many Requests` + header `Retry-After` |
| TC-06 | P2 | Edge | MWeb, Android | UI | Virtual keyboard & viewport | Layar login mobile | Fokus input password -> ketik -> submit | CTA tetap bisa diakses, tidak tertutup keyboard/overflow | Login berhasil tanpa error layout |
```

---

## 4. Platform-Specific Automation Checklist

### Web & Mobile Web (WDIO)
- [ ] Mobile Web config pakai Chrome mobile emulation (`mobileEmulation: { deviceName: 'Pixel 7' }` atau custom `deviceMetrics` + `userAgent`) jika mengetes responsive/mobile browser.
- [ ] Cek tidak ada console error / uncaught exception saat flow berjalan.
- [ ] Verifikasi state setelah `browser.refresh()` dan perilaku navigasi `browser.back()`.
- [ ] Gunakan `data-testid` / ARIA selector; hindari class CSS dinamis (Tailwind utility / styled-components hash).

### Android Native (WDIO + Appium UiAutomator2)
- [ ] Handle soft keyboard (`if (await driver.isKeyboardShown()) await driver.hideKeyboard()`).
- [ ] Pastikan state bersih antar test (reset app / clear data / logout) agar tidak bocor ke test berikutnya.
- [ ] Cek kompatibilitas locator (`~accessibility-id` / `id=...`); hindari XPath absolut (`/hierarchy/...`).
- [ ] Perhatikan transisi Native ↔ WebView (`driver.getContexts()` / `driver.switchContext()`) jika ada halaman hybrid/SSO.
- [ ] Cek behavior saat app di-background (`driver.background(3)`) atau kehilangan koneksi jika relevan dengan fitur.

### API & Hybrid Layer
- [ ] Validasi status code **dan** struktur response (minimal field wajib & tipe data).
- [ ] Gunakan API client ringan (`fetch` bawaan Node 20+) di `test/api/` untuk seeding, cleanup, atau API test mandiri.
- [ ] Pastikan data test memakai prefix unik (misal `auto_<timestamp>@...`) dan dibersihkan di `after`/`afterEach`.

---

## 5. Upgrade & Engineering Audit Checklist

Gunakan daftar ini untuk memilih 3–5 rekomendasi upgrade paling relevan di setiap task:

1. **Testability**: Tambah `data-testid` (Web) dan `contentDescription` / `testTag` (Android) pada elemen krusial.
2. **Kecepatan Suite**:
   - Tambah Mobile Web config (`config/wdio.mobile-web.conf.ts`) bila belum ada.
   - Tambah API helper (`test/api/`) untuk login bypass & data seeding.
   - Tambah tagging Mocha (`@smoke`, `@regression`) dengan `--mochaOpts.grep` di `package.json`.
3. **Reliability & Observability**:
   - Capture network failure & browser console log otomatis ke Allure saat test gagal.
   - Validasi schema API pakai `zod` atau `ajv` agar breaking change backend langsung ketahuan.
   - Tambah retry terukur hanya untuk flaky network/infra (`specFileRetries` di CI, bukan menyembunyikan bug lokal).
4. **Data & Security Hygiene**:
   - Pisahkan test data per environment (`test/data/staging.ts`, `test/data/dev.ts`) + faker/factory.
   - Pastikan kredensial sensitif hanya dari `.env` / CI secrets, tidak pernah di-commit.
5. **AI Engineering Capabilities**:
   - *Flaky triage*: script/workflow untuk merangkum kegagalan Allure & mengelompokkan root cause (locator vs API vs timeout).
   - *Contract-driven test maintenance*: deteksi diff OpenAPI/Swagger untuk menandai spec mana yang terdampak.
   - *Synthetic edge-case generator*: generate variasi input boundary/i18n/invalid payload secara terstruktur.
6. **CI/CD Integration**:
   - Workflow GitHub Actions / GitLab CI terpisah untuk `smoke` (PR gate) dan `regression` (nightly).
   - Publish Allure report sebagai artifact/pages + notifikasi Slack/Teams jika `@smoke` gagal.
