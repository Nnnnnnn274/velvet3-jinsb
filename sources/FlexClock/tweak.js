// FlexClock by tr3tol, modified for the jinsb Sources scripting interface on 2026-12-31.
// SPDX-License-Identifier: GPL-3.0-only. See LICENSE in the FlexClock source folder.
// The build supplies flexClockArtwork, generated from original digits in artwork.mjs.
/* global flexClockArtwork */
(() => {
  "use strict";

  const displayName = "CSProminentDisplayView";
  const timeName = "CSProminentTimeView";
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  const glyphs = "0123456789:";
  const animationKeys = { clock: "flexclock.stock", artwork: "flexclock.artwork", date: "flexclock.date" };
  const layerTimeout = 12;
  const viewClass = cls("UIView");
  const imageViewClass = cls("UIImageView");
  const imageClass = cls("UIImage");
  const dataClass = cls("NSData");
  const animationClass = cls("CABasicAnimation");
  const colorClass = cls("UIColor");
  const powerClass = cls("NSProcessInfo");
  const records = new Map();
  const pending = new Map();
  const logged = new Set();
  const watched = new Set();
  let settings;
  let active = true;
  let queued = false;
  let loadKey;
  let decoded;
  let cachedHourMode;
  let hourModeChecked = 0;

  function reportOnce(key, message) {
    if (logged.has(key)) return;
    logged.add(key);
    log("FlexClock: " + message);
  }

  function number(key, fallback, min, max) {
    const value = Number(pref(key) ?? fallback);
    return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
  }

  function read(object, selector) {
    try { return object && object.respondsToSelector_(selector) ? object.call(selector) : null; }
    catch (_) { return null; }
  }

  function isKind(object, name) {
    return !!object && !!object.isKindOfClass_(name);
  }

  function same(first, second) {
    return first === second || (!!first && !!second && !!first.isEqual_(second));
  }

  function boundsAreUsable(rect) {
    return Array.isArray(rect) && rect.length === 4 && rect.every(Number.isFinite) && rect[2] > 4 && rect[3] > 4;
  }

  function parentDisplay(view) {
    for (let depth = 0; view && depth < 10; depth += 1) {
      if (isKind(view, displayName)) return view;
      view = view.superview();
    }
    return null;
  }

  function findClock(display) {
    const direct = read(display, "timeView");
    if (isKind(direct, timeName)) return direct;
    const queue = display.subviews().slice(0, 40);
    for (let i = 0; i < queue.length; i += 1) {
      const child = queue[i];
      if (isKind(child, timeName)) return child;
      if (queue.length < 40) queue.push(...child.subviews().slice(0, 40 - queue.length));
    }
    return null;
  }

  function pngSize(encoded) {
    if (typeof encoded !== "string" || encoded.length < 32 || encoded.length > 96000
      || encoded.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) return null;
    const bytes = [];
    for (let index = 0; index < 32; index += 4) {
      const a = alphabet.indexOf(encoded[index]);
      const b = alphabet.indexOf(encoded[index + 1]);
      const c = alphabet.indexOf(encoded[index + 2]);
      const d = alphabet.indexOf(encoded[index + 3]);
      if (a < 0 || b < 0 || c < 0 || d < 0) return null;
      bytes.push((a << 2) | (b >>> 4), ((b & 15) << 4) | (c >>> 2), ((c & 3) << 6) | d);
    }
    const word = at => bytes.slice(at, at + 4).reduce((total, byte) => total * 256 + byte, 0);
    if (word(0) !== 0x89504E47 || word(4) !== 0x0D0A1A0A || word(8) !== 13 || word(12) !== 0x49484452) return null;
    const width = word(16), height = word(20);
    return width > 0 && height > 0 && width <= 256 && height <= 256 ? { width, height } : null;
  }

  function loadPack(pack) {
    if (!pack || !pack.glyphs || typeof pack.glyphs !== "object") return null;
    const images = new Map();
    let pixels = 0;
    for (const glyph of glyphs) {
      const value = pack.glyphs[glyph];
      const frames = Array.isArray(value) ? value : [value];
      if (!frames.length || frames.length > 12) return null;
      const size = pngSize(frames[0]);
      if (!size) return null;
      for (const frame of frames) {
        const shape = pngSize(frame);
        if (!shape || shape.width !== size.width || shape.height !== size.height) return null;
        pixels += shape.width * shape.height;
        if (pixels > 3000000) return null;
      }
      images.set(glyph, { frames, aspect: size.width / size.height, decoded: [], templates: [] });
    }
    const duration = Number(pack.duration);
    return { images, duration: Number.isFinite(duration) ? Math.min(10, Math.max(0.25, duration)) : 1.5 };
  }

  function getPack(name, text) {
    const key = name === "Custom" ? "Custom:" + text : name;
    if (loadKey === key) return decoded;
    loadKey = key;
    decoded = null;
    try {
      const pack = name === "Custom" ? text.length <= 420000 && JSON.parse(text) : flexClockArtwork[name];
      decoded = loadPack(pack);
    } catch (_) {
      decoded = null;
    }
    if (decoded) {
      logged.delete("bad-pack");
      reportOnce("pack:" + name, "validated all digit files in the " + name + " pack.");
    } else {
      reportOnce("bad-pack", "the digit pack is missing or invalid; showing the system clock.");
    }
    return decoded;
  }

  function configuration() {
    const name = String(pref("pack") || "Amber");
    const hex = String(pref("tint") || "").trim().replace(/^#/, "");
    const tint = colorClass && /^[0-9a-f]{6}$/i.test(hex) ? colorClass.colorWithRed_green_blue_alpha_(
      parseInt(hex.slice(0, 2), 16) / 255, parseInt(hex.slice(2, 4), 16) / 255, parseInt(hex.slice(4, 6), 16) / 255, 1
    ) : null;
    return {
      pack: getPack(name, String(pref("customPack") || "").trim()), tint,
      animated: pref("animated") !== false, powerAware: pref("staticInLowPower") !== false,
      speed: number("speed", 100, 25, 300) / 100, height: number("height", 76, 30, 115) / 100,
      gap: number("spacing", 7, -6, 28), offset: number("offset", 0, -65, 65),
      format: String(pref("format") || "System"), hideDate: !!pref("hideDate")
    };
  }

  function systemUses12Hour() {
    const now = Date.now();
    if (cachedHourMode !== undefined && now - hourModeChecked < 60000) return cachedHourMode;
    hourModeChecked = now;
    try {
      const locale = cls("NSLocale").currentLocale();
      const pattern = String(cls("NSDateFormatter").dateFormatFromTemplate_options_locale_("j", 0, locale));
      if (/[hHKk]/.test(pattern)) {
        cachedHourMode = /[hK]/.test(pattern);
        return cachedHourMode;
      }
    } catch (_) {
      // The script's current locale can also supply the hour cycle.
    }
    cachedHourMode = typeof Intl === "object" ? new Intl.DateTimeFormat(undefined, { hour: "numeric" }).resolvedOptions().hour12 ?? true : true;
    return cachedHourMode;
  }

  function clockText(clock, display) {
    const date = read(display, "displayDate") || read(clock, "date");
    const seconds = read(date, "timeIntervalSince1970");
    const now = seconds != null && Number.isFinite(Number(seconds)) ? new Date(Number(seconds) * 1000) : new Date();
    const hour = now.getHours();
    const twelve = settings.format === "12-hour" || (settings.format === "System" && systemUses12Hour());
    return (twelve ? String(hour % 12 || 12) : String(hour).padStart(2, "0")) + ":" + String(now.getMinutes()).padStart(2, "0");
  }

  function removeAnimation(layer, key) {
    try { if (layer) layer.removeAnimationForKey_(key); }
    catch (_) { reportOnce("restore", "could not release a clock view that was already being rebuilt."); }
  }

  function remove(key, record) {
    removeAnimation(record.clockLayer, animationKeys.clock);
    removeAnimation(record.dateLayer, animationKeys.date);
    removeAnimation(record.artLayer, animationKeys.artwork);
    try {
      for (const digit of record.digits) digit.stopAnimating();
      record.overlay.removeFromSuperview();
    } catch (_) { reportOnce("remove-view", "could not remove an image row that was already being rebuilt."); }
    records.delete(key);
  }

  function holdOpacity(layer, key, opacity) {
    // Override presentation only. The system value returns when the animation expires.
    const animation = animationClass.animationWithKeyPath_("opacity");
    animation.setFromValue_(opacity);
    animation.setToValue_(opacity);
    animation.setDuration_(layerTimeout);
    animation.setRemovedOnCompletion_(true);
    layer.addAnimation_forKey_(animation, key);
  }

  function makeRow(clock, host) {
    const clockLayer = clock.layer();
    const overlay = viewClass.new();
    overlay.setUserInteractionEnabled_(false);
    overlay.setIsAccessibilityElement_(false);
    overlay.setAccessibilityElementsHidden_(true);
    const artLayer = overlay.layer();
    artLayer.setOpacity_(0);
    whenGone(overlay, "removeFromSuperview", 0);
    host.addSubview_(overlay);
    return { clock, host, overlay, artLayer, clockLayer, digits: [] };
  }

  function digitFrames(entry, animated, tinted) {
    const count = animated ? entry.frames.length : 1;
    for (let index = 0; index < count; index += 1) {
      if (!entry.decoded[index]) {
        const data = dataClass.alloc().initWithBase64EncodedString_options_(entry.frames[index], 0);
        const image = data && imageClass.imageWithData_(data);
        if (!image) throw new Error("Digit frame could not be decoded");
        entry.decoded[index] = image;
      }
      if (tinted && !entry.templates[index]) entry.templates[index] = entry.decoded[index].imageWithRenderingMode_(2);
    }
    return (tinted ? entry.templates : entry.decoded).slice(0, count);
  }

  function artworkRow(record, rect, text, animate) {
    const signature = JSON.stringify([rect, text, animate]);
    if (record.settings === settings && record.signature === signature) return;
    const entries = [...text].map(glyph => settings.pack.images.get(glyph));
    if (entries.length < 4 || entries.some(entry => !entry)) throw new Error("Unrenderable time");
    record.overlay.setFrame_(rect);
    while (record.digits.length < entries.length) {
      const image = imageViewClass.new();
      image.setContentMode_(1);
      image.setUserInteractionEnabled_(false);
      record.overlay.addSubview_(image);
      record.digits.push(image);
    }

    const [, , width, height] = rect;
    const aspects = entries.reduce((total, entry) => total + entry.aspect, 0);
    let digitHeight = height * settings.height;
    const narrowest = Math.min(...entries.map(entry => entry.aspect)) * digitHeight;
    let gap = Math.max(settings.gap, -narrowest * 0.45);
    const naturalWidth = aspects * digitHeight + (entries.length - 1) * gap;
    const fit = Math.min(1, width / naturalWidth);
    digitHeight *= fit;
    gap *= fit;
    let left = (width - naturalWidth * fit) / 2;
    const top = (height - digitHeight) / 2 + settings.offset;
    for (let i = 0; i < record.digits.length; i += 1) {
      const image = record.digits[i], entry = entries[i];
      image.stopAnimating();
      image.setHidden_(!entry);
      if (!entry) continue;
      const frames = digitFrames(entry, animate, !!settings.tint);
      if (settings.tint) image.setTintColor_(settings.tint);
      image.setImage_(frames[0]);
      image.setAnimationImages_(frames.length > 1 ? frames : null);
      image.setAnimationDuration_(settings.pack.duration / settings.speed);
      image.setAnimationRepeatCount_(0);
      image.setFrame_([left, top, digitHeight * entry.aspect, digitHeight]);
      left += digitHeight * entry.aspect + gap;
    }
    if (animate) for (let i = 0; i < entries.length; i += 1) if (entries[i].frames.length > 1) record.digits[i].startAnimating();
    record.signature = signature;
    record.settings = settings;
  }

  function hostFor(clock, display) {
    if (display && clock.isDescendantOfView_(display)) return display;
    const direct = clock.superview();
    if (direct && /vibrancy|visualeffect/i.test(String(direct.class()))) return direct.superview() || direct;
    return direct;
  }

  function timeRect(clock, host) {
    const bounds = clock.bounds();
    if (!boundsAreUsable(bounds)) return null;
    try { return host.convertRect_fromView_(bounds, clock); }
    catch (_) { return same(clock.superview(), host) ? clock.frame() : null; }
  }

  function styleClock(clock, display) {
    if (!isKind(clock, timeName)) return;
    const key = clock.hash();
    let record = records.get(key);
    const editing = display && read(display, "usesEditingLayout");
    if (!settings.pack || !clock.window() || clock.isHidden() || editing || Number(clock.alpha()) <= 0.01) {
      if (record) remove(key, record);
      return;
    }
    const host = hostFor(clock, display);
    const rect = host && timeRect(clock, host);
    if (!boundsAreUsable(rect)) {
      if (record) remove(key, record);
      reportOnce("geometry", "the clock view has no drawable bounds yet.");
      return;
    }
    try {
      if (record && (!same(record.clock, clock) || !same(record.host, host))) {
        remove(key, record);
        record = null;
      }
      if (!record) {
        if (records.size >= 12) remove(...records.entries().next().value);
        record = makeRow(clock, host);
        records.set(key, record);
      }
      if (!same(record.overlay.superview(), host)) host.addSubview_(record.overlay);
      const lowPower = settings.powerAware && !!read(read(powerClass, "processInfo"), "isLowPowerModeEnabled");
      artworkRow(record, rect, clockText(clock, display), settings.animated && !lowPower);
      const subtitle = settings.hideDate ? read(display, "subtitleView") : null;
      const dateLayer = isKind(subtitle, "UIView") && !same(subtitle, clock) ? subtitle.layer() : null;
      const changedDate = !same(record.dateLayer ?? null, dateLayer);
      if (changedDate) removeAnimation(record.dateLayer, animationKeys.date);
      const now = Date.now();
      const opacity = Number(clock.alpha());
      if (now - (record.renewedAt || 0) >= 2500 || record.opacity !== opacity || changedDate) {
        holdOpacity(record.artLayer, animationKeys.artwork, opacity);
        holdOpacity(record.clockLayer, animationKeys.clock, 0);
        if (dateLayer) holdOpacity(dateLayer, animationKeys.date, 0);
        record.renewedAt = now;
        record.opacity = opacity;
      }
      record.dateLayer = dateLayer;
      reportOnce("render", "rendered replacement digits on the clock view.");
    } catch (_) {
      if (record) remove(key, record);
      reportOnce("render-error", "the image row could not be displayed; using the system clock.");
    }
  }

  function applyTarget(view, displayTarget) {
    if (displayTarget) styleClock(findClock(view), view);
    else styleClock(view, parentDisplay(view));
  }

  function enqueue(view, displayTarget) {
    if (!active) return;
    pending.set(view.hash(), { view, displayTarget });
    if (queued) return;
    queued = true;
    after(0.02, () => {
      queued = false;
      const batch = [...pending.values()];
      pending.clear();
      for (const { view, displayTarget } of batch) {
        try { applyTarget(view, displayTarget); }
        catch (_) { reportOnce("view-error", "a clock view was unavailable."); }
      }
    });
  }

  function register() {
    for (const [name, methods] of [[displayName, ["layoutSubviews", "setDisplayDate:"]], [timeName, ["layoutSubviews"]]]) {
      if (watched.has(name) || !cls(name)) continue;
      watched.add(name);
      for (const method of methods) {
        hook(name, method, (view, original) => {
          original();
          if (isKind(view, name)) enqueue(view, name === displayName);
        });
      }
      reportOnce("found:" + name, "found " + name + ".");
    }
  }

  function scan() {
    register();
    for (const [name, displayTarget] of [[displayName, true], [timeName, false]]) {
      if (watched.has(name)) for (const view of views(name)) enqueue(view, displayTarget);
    }
  }

  function refresh() {
    settings = configuration();
    if (!settings.pack) for (const [key, record] of records) remove(key, record);
    else for (const record of records.values()) enqueue(record.clock, false);
    scan();
  }

  if (!viewClass || !imageViewClass || !imageClass || !dataClass || !animationClass) {
    log("FlexClock: image or animation classes are unavailable; using the system clock.");
    return;
  }
  log("FlexClock 0.1.0: running on iOS " + device.system + ".");
  onPrefs(refresh);
  onSwitch(enabled => {
    active = enabled;
    if (enabled) refresh();
    else {
      pending.clear();
      queued = false;
      for (const [key, record] of records) remove(key, record);
    }
  });
  every(4, () => {
    for (const [key, record] of records) {
      if (record.clock.window()) enqueue(record.clock, false);
      else remove(key, record);
    }
    if (!records.size) scan();
  });
  refresh();
})();
