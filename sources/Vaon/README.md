# Vaon for jinsb

An experimental iOS 27.0.1 port of [Vaon by atar13 and SingleKeycap](https://github.com/atar13/Vaon). It displays battery levels for this device and accessories that report a battery level to iOS. The strip shows device glyphs, percentages, and charging rings. Devices seen during the current jinsb session appear as **Last seen** after disconnecting.

Refresh the existing [GitHub feed](https://raw.githubusercontent.com/Nnnnnnn274/velvet3-jinsb/main/repo.json) and update **Vaon for jinsb** to **0.1.1**. Fully quit and reopen jinsb, enable Vaon, and open the App Switcher. The phone's battery should appear at the bottom, even with no accessories. Connect an accessory that appears in the system Batteries widget, then reopen the App Switcher. Swipe the battery strip horizontally when it has more devices than fit across the display.

The settings include size, spacing, placement, background opacity and glass, and charging animation. **Grid** is optional and uses the system's native grid layout when the required switcher classes and settings are available. Close the App Switcher before changing the layout.

Battery data stays in the current session. Accessories with separate case and bud levels appear separately when iOS reports them separately. The strip records last-seen levels while the App Switcher is open. If the accessory controller can't supply the phone's battery, Vaon can use the phone's battery reading or the status-bar battery view. If the strip stays missing, look for the `Vaon 0.1.1` log and any lines reporting the controller class, attachment path, or battery source. The build has passed simulated checks and still needs an iPhone test.

Based on [Vaon by atar13](https://github.com/atar13/Vaon/tree/a8233ce9b2a6a6a6a3fd1cf028b6d85ae626a5e5). See the [MIT license](LICENSE).
