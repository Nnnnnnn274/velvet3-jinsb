# Velvet 3 for jinsb

Home Screen, notification, Control Center, Lock Screen, volume HUD, and App Switcher tweaks for jinsb on iOS 27.0.1.

Add this URL in the **Sources** tab of jinsb, then install the tweak you want from the Sources list.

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

## Test FlexClock 0.1.0

Refresh the same feed, install **FlexClock for jinsb**, and enable it under **Tweaks**. Swipe down to show the Lock Screen while jinsb is open, then try locking and waking the iPhone. The default **Amber** pack shows animated amber digits. If the script stops refreshing, the stock clock should return within 12 seconds.

See [FlexClock source, custom pack instructions, and build steps](sources/FlexClock/README.md) and its [GPL-3.0 license](sources/FlexClock/LICENSE). FlexClock was adapted from [tr3tol's source](https://github.com/tr3tol/FlexClock/tree/d83bab703d5ea2b99c4cbbc574a1ad53b43e4d55) and uses original digit artwork.

## Test SmartVolumeControl3 0.1.0

Refresh the same feed, install **SmartVolumeControl3 for jinsb**, and enable it under **Tweaks**. Press a hardware volume button while the iPhone is unlocked. The default **Pill** appears near the top with a meter and percentage. **Meter** and **Rail** are the other two styles.

See the [settings and test instructions](sources/SmartVolumeControl3/README.md) and [MIT license](sources/SmartVolumeControl3/LICENSE). The package passed simulated checks and still needs an iPhone test.

## Test Vaon 0.1.1

Refresh the same feed, update **Vaon for jinsb**, fully quit and reopen jinsb, and enable the tweak under **Tweaks**. Open the App Switcher and look for the battery strip at the bottom. Connect an accessory that appears in the system Batteries widget to check its level in the strip.

See the [Vaon settings and test instructions](sources/Vaon/README.md) and [MIT license](sources/Vaon/LICENSE).

## Test NeonBoard 0.1.1

Refresh the same feed, update **NeonBoard for jinsb**, and fully quit and reopen jinsb. Enable NeonBoard, then check Safari, Settings, Messages, or Phone on the Home Screen. Use **Icon theme** to select a custom slot. The [NeonBoard guide](sources/NeonBoard/README.md) explains direct folder import in a build of jinsb with the [Files picker patch](sources/NeonBoard/jinsb-folder-import.patch).
