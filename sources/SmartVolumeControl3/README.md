# SmartVolumeControl3 for jinsb

An experimental iOS 27.0.1 port of [midkin's SmartVolumeControl3](https://github.com/midkin/SmartVolumeControl3). It adds three volume HUD layouts, four skins, adjustable glass and tint opacity, percentage display, and dismissal timing. It also offers optional haptic feedback and a volume-step override on builds that expose the system step methods.

## Install and test

Refresh the existing [GitHub feed](https://raw.githubusercontent.com/Nnnnnnn274/velvet3-jinsb/main/repo.json), install and enable **SmartVolumeControl3 for jinsb**, and press a hardware volume button while the iPhone is unlocked. The default **Pill** appears near the top with a meter and percentage. Try **Meter** or **Rail** to check the other layouts.

**Keep the system volume HUD visible** makes the new HUD supplemental. With it turned off, the port fades the native HUD only when it can identify the volume view. The custom HUD displays the level. Use the hardware buttons or the system sliders to adjust it. **Show when iOS presents the Lock Screen HUD** follows the system's normal presentation event on the Lock Screen.

If the custom HUD doesn't appear, the jinsb log starts with `SmartVolumeControl3 0.1.0` and reports whether the system presentation event was available and whether a replacement was shown. This build passed simulated tests and still needs an iPhone check.

The first release focuses on the HUD presentation. The original drag-to-set replacement slider, fast mute, screen wake, and Activator integration are outside this version.

Based on [SmartVolumeControl3 by midkin](https://github.com/midkin/SmartVolumeControl3/tree/9b7a6535cee500c56d471c9a5e0f19e4561b35bc). See the [MIT license](LICENSE).
