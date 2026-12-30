# macOS Install & Update Guide (Apple Silicon)

This guide explains how to install, open, and update unsigned Phase 1 builds of **Carousel Studio** on macOS (`SD-25`, `DP-02`, `TR-10`). Production ends at the finished-asset folder on this computer. Approval mode is the default run once generation exists (D-49). Catalog products are packaged goods (D-52). This guide does not claim that R1 is ready to launch.

## Supported Macs

- **Supported:** Apple silicon Macs (M1 or newer, `arm64`) using the `Carousel.Studio-<version>-mac-arm64.dmg` installer from the public GitHub Releases page.
- **Not supported in Phase 1:** Intel Macs (`x64`).

## Why macOS blocks Carousel Studio

Phase 1 installers ship **unsigned and unnotarized** (`SD-25`). When you download a `.dmg` from the internet, macOS attaches a download quarantine flag (`com.apple.quarantine`) and Gatekeeper blocks the app with:

> **"Carousel Studio" Not Opened**
> Apple could not verify "Carousel Studio" is free of malware that may harm your Mac or compromise your privacy.

On macOS 15 (Sequoia) and newer, **Right-click → Open** no longer bypasses this dialog; only **Move to Trash** and **Done** are shown. Use one of the two methods below instead.

## Step 1: Copy Carousel Studio to Applications

1. Open the downloaded `.dmg` file.
2. Drag **Carousel Studio** into your **Applications** (`/Applications`) folder.
   - Do not launch the app directly from the mounted `.dmg` window (the disk image is read-only).
3. Eject the mounted disk image if desired.

## Step 2: Allow macOS to open the app

### Option A — System Settings (recommended, no Terminal)

1. Open **Applications** and double-click **Carousel Studio** once.
2. When the `"Carousel Studio" Not Opened` dialog appears, click **Done** (do **not** click **Move to Trash**).
3. Open **System Settings → Privacy & Security** (*Cài đặt hệ thống → Quyền riêng tư & Bảo mật*).
4. Scroll down to the **Security** (*Bảo mật*) section. You will see a notice that `"Carousel Studio"` was blocked.
5. Click **Open Anyway** (*Vẫn mở*).
6. Authenticate with Touch ID or your Mac password, then click **Open Anyway** (*Vẫn mở*) again to confirm.

After you allow it once, **Carousel Studio** opens normally from Applications.

### Option B — Terminal (fastest)

After dragging **Carousel Studio** into `/Applications`, open **Terminal** and remove the download quarantine attribute:

```bash
xattr -dr com.apple.quarantine "/Applications/Carousel Studio.app"
```

Then launch the app from **Applications**, or run:

```bash
open "/Applications/Carousel Studio.app"
```

### Troubleshooting: macOS says the app is "damaged"

If macOS reports that `"Carousel Studio" is damaged and can't be opened` on Apple silicon after clearing the quarantine flag, apply a local ad-hoc signature and open it again:

```bash
codesign --force --deep --sign - "/Applications/Carousel Studio.app"
open "/Applications/Carousel Studio.app"
```

## Updating Carousel Studio on macOS

Because Phase 1 builds are unsigned, macOS does not perform silent in-place updates (`SD-25`):

1. Download the newer `mac-arm64.dmg` from GitHub Releases.
2. Quit **Carousel Studio**.
3. Open the `.dmg` and drag **Carousel Studio** into **Applications**, choosing **Replace** (*Thay thế*).
4. Repeat **Step 2** if Gatekeeper prompts again on first launch of the new version.

### Data & Keychain note after an update

- Your profile, local database (`studio.sqlite`), encrypted API keys (`credentials.enc`), logs, and `output/` folder live in `~/Library/Application Support/Carousel Studio`, outside `/Applications`, so replacing the app does not delete your data.
- Because the unsigned app binary changes on update, macOS may ask for your login **Keychain** password (`safeStorage`) the first time the new version reads saved API keys. Allow access so the app can continue using your saved keys.

---

## Hướng dẫn nhanh tiếng Việt (nguồn cho US-36 và trang GitHub Release)

**Hỗ trợ:** Máy Mac dùng chip Apple silicon (M1 trở lên, bản `mac-arm64.dmg`). Chưa hỗ trợ Mac chip Intel trong Phase 1.

### Cài đặt và mở lần đầu trên macOS

1. Mở tệp `.dmg` vừa tải và kéo **Carousel Studio** vào thư mục **Applications** (*Ứng dụng*). Không mở trực tiếp trong cửa sổ `.dmg`.
2. Mở **Carousel Studio** trong **Applications** một lần. Khi hiện cảnh báo *"Carousel Studio" Not Opened* (không thể xác minh), bấm **Done** (*Xong*) — **không** bấm **Move to Trash** (*Chuyển vào thùng rác*).
3. Mở **Cài đặt hệ thống → Quyền riêng tư & Bảo mật** (*System Settings → Privacy & Security*).
4. Kéo xuống mục **Bảo mật** (*Security*), tìm dòng thông báo **Carousel Studio** bị chặn và bấm **Vẫn mở** (*Open Anyway*).
5. Xác nhận bằng Touch ID hoặc mật khẩu máy Mac, sau đó bấm **Vẫn mở** (*Open Anyway*) một lần nữa.

**Cách nhanh bằng Terminal (tùy chọn):** Sau khi đã kéo ứng dụng vào **Applications**, chạy lệnh:

```bash
xattr -dr com.apple.quarantine "/Applications/Carousel Studio.app"
```

Nếu macOS vẫn báo ứng dụng bị hỏng (*damaged*), chạy thêm:

```bash
codesign --force --deep --sign - "/Applications/Carousel Studio.app"
```

### Cập nhật và lưu ý Keychain

- Khi có phiên bản mới: thoát ứng dụng, mở tệp `.dmg` mới, kéo **Carousel Studio** vào **Applications** và chọn **Thay thế** (*Replace*), sau đó lặp lại bước cho phép Gatekeeper nếu được hỏi.
- Dữ liệu của bạn nằm tại `~/Library/Application Support/Carousel Studio` (ngoài tệp ứng dụng) nên không bị mất khi cập nhật.
- Vì bản Phase 1 chưa ký số, sau khi cập nhật macOS có thể hỏi mật khẩu **Keychain** (*Chuỗi khóa đăng nhập*) để ứng dụng đọc lại khóa API đã lưu — hãy nhập mật khẩu và cho phép.
