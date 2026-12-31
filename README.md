# Velvet 3 for jinsb

Notification, Control Center, and Lock Screen styling for jinsb on iOS 27.0.1.

Add this URL in the **Sources** tab of jinsb, then install **Velvet 3 for jinsb**, **Magma Evo for jinsb**, or **Dress for jinsb**.

```text
https://raw.githubusercontent.com/Nnnnnnn274/velvet3-jinsb/main/repo.json
```

## Test 0.1.1

Refresh Sources and update Velvet 3. Fully quit and reopen jinsb, since an update may leave the previous script running in memory. In Velvet 3 settings, select **Liquid Glass → Tint only** and set **Background tint opacity** to 50%. Trigger a fresh banner to check the tint. At 0% in Tint only mode, a recognized backdrop is transparent. **Clear glass** keeps a translucent native glass effect when the notification exposes one.

In the jinsb log, check for **Velvet 3 0.1.1** and the lines reporting a matched glass effect or the overlay position. The update has passed simulated tests. Rendering on the phone still needs verification.

Based on [Velvet 3 by belubruh123](https://github.com/belubruh123/Velvet3) and [Velvet 2 by NoisyFlake](https://github.com/NoisyFlake/Velvet2). See [LICENSE](LICENSE).

## Test Magma Evo 0.1.0

Refresh the same feed and install **Magma Evo for jinsb**. Enable it under **Tweaks** and reopen Control Center. The initial theme includes module tints, active connectivity colors, and styling for recognized brightness, volume, and Now Playing views. Use **Liquid Glass** and **Module tint opacity** to adjust the backdrop. If a control remains unchanged, look for the `Magma Evo 0.1.0` and `Magma Evo:` lines in the jinsb log.

The package passed simulated checks. iPhone rendering and the compatibility of individual Control Center views still need testing.

Based on [Magma Evo by NoisyFlake](https://github.com/waruhachi/MagmaEvo/tree/86035b8). See [LICENSE](LICENSE).

## Test Dress 0.1.0

Refresh the same feed, install **Dress for jinsb**, and enable it under **Tweaks**. Set **Clock opacity** to **60%**, then turn off and wake the screen to check the clock. The default purple Quick Action tint provides a second check when the bottom controls are present.

Dress includes clock and date styling, Quick Action glass and tint opacity, and settings for recognized home bar, lock icon, swipe hint, and notification views. The package passed simulated checks and still needs an iPhone test. The jinsb log starts with `Dress 0.1.0`.

Based on [Dress by Litten](https://github.com/kritanta-ios-tweaks/Dress/tree/45f73eb7159d986f2a4dfb20db1c080a528bd118). See the [Dress MIT license](licenses/Dress.txt).
