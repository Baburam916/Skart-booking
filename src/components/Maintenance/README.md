# Maintenance Gate (scheduled downtime page)

A reusable full-screen "Service Under Maintenance" page. During a hardcoded
time window it replaces the whole app, so nobody can click or perform any
activity from the frontend. When the window ends, the app comes back by itself.

## Files

| File | Purpose |
| --- | --- |
| `src/components/Maintenance/maintenanceConfig.ts` | **The only file you edit for a normal downtime.** Start time, duration, title, message, on/off switch. |
| `src/components/Maintenance/MaintenanceGate.tsx` | The component: time check, countdown, page UI. |
| `src/main.tsx` | Wraps `<TitleManager />` and `<Router />` in `<MaintenanceGate>`. One-time setup, already done. |
| `tailwind.config.js` | Custom `animate-mg-*` animations used by the page (fade-in, floating glow, road, truck bob, shimmer, drift). |
| `src/assets/images/Side_logo2.png` | Skart Edge logo shown at the top of the card. |

## Files changed for this feature

![Changed files in git](docs/changed-files.png)

| File | Change |
| --- | --- |
| `tailwind.config.js` | Added the `mg-*` animations (see below). |
| `src/main.tsx` | Wrapped the app in `<MaintenanceGate>`. |
| `src/components/Maintenance/maintenanceConfig.ts` | New: downtime window and text. |
| `src/components/Maintenance/MaintenanceGate.tsx` | New: the gate component and page UI. |

This README and `docs/changed-files.png` are documentation only.

## Required changes in `tailwind.config.js`

The page is styled only with Tailwind classes. Two things in
`tailwind.config.js` matter:

**1. Already existing colors (no change needed).** The page uses `bg-mustard`
(`#efb847`) and `bg-primary` (`#777779`, the grey logo banner), which are
already defined under `theme.extend.colors`. If you copy this feature into a
project without them, add:

```js
colors: {
  primary: "#777779",
  mustard: "#efb847",
},
```

**2. Added animations (required).** Inside `theme.extend`, add an `animation`
block directly above the existing `keyframes` block, and add the `mg-*`
entries at the top of `keyframes`:

```js
theme: {
  extend: {
    animation: {
      "mg-fade-up": "mg-fade-up .7s cubic-bezier(.2,.8,.2,1) both",
      "mg-float": "mg-float 9s ease-in-out infinite",
      "mg-float-rev": "mg-float 11s ease-in-out infinite reverse",
      "mg-road": "mg-road .8s linear infinite",
      "mg-bob": "mg-bob .7s ease-in-out infinite",
      "mg-shimmer": "mg-shimmer 2.5s linear infinite",
      "mg-drift": "mg-drift 3s ease-in-out infinite",
    },
    keyframes: {
      "mg-fade-up": {
        from: { opacity: 0, transform: "translateY(24px) scale(.97)" },
        to: { opacity: 1, transform: "none" },
      },
      "mg-float": {
        "0%,100%": { transform: "translate(0,0)" },
        "50%": { transform: "translate(30px,25px)" },
      },
      "mg-road": { to: { backgroundPosition: "-40px 0" } },
      "mg-bob": {
        "0%,100%": { transform: "translateY(0)" },
        "50%": { transform: "translateY(-2px)" },
      },
      "mg-shimmer": { to: { backgroundPosition: "-200% 0" } },
      "mg-drift": {
        "0%,100%": { transform: "translateX(-6px)", opacity: 0.4 },
        "50%": { transform: "translateX(6px)", opacity: 1 },
      },
      // ...existing keyframes (intro-divider, intro-menu, ...)
    },
  },
},
```

| Class used in the page | What it animates |
| --- | --- |
| `animate-mg-fade-up` | Card sliding/fading in on load |
| `animate-mg-float`, `animate-mg-float-rev` | Soft background glows drifting |
| `animate-mg-road` | Dashed road lane moving |
| `animate-mg-bob` | Truck bobbing |
| `animate-mg-shimmer` | Progress bar shine |
| `animate-mg-drift` | Speed lines behind the truck |

Without these entries the page still shows, but the animations do not run.
Nothing else in the config (plugins, content paths, dark mode) needs to change;
the `content` globs already include `./src/**/*.{js,jsx,ts,tsx}`, so the
classes are picked up automatically. Restart `npm run dev` after editing
`tailwind.config.js`.

## How to schedule a downtime

Edit `maintenanceConfig.ts`:

```ts
export const MAINTENANCE_CONFIG = {
  ENABLED: true,
  START: "10-10-2026 03:00:00 PM", // DD-MM-YYYY HH:MM:SS AM/PM
  DURATION_MINUTES: 120,
  TITLE: "Service Under Maintenance",
  // Use \n to start a new line.
  MESSAGE:
    "We are performing scheduled maintenance to improve your experience.\nPlease do not perform any activity until the service is back.",
};
```

- `START` must be exactly `DD-MM-YYYY HH:MM:SS AM/PM` and is read as **IST (+05:30)**.
  A string in any other format is ignored and the page never shows (the app loads normally).
- The page is shown while `START <= now < START + DURATION_MINUTES`.
- Set `ENABLED: false` to switch it off without deleting anything.
- Then build and deploy the frontend. The change only takes effect after deployment.

## What users see

- "Scheduled Maintenance" badge, Skart Edge logo, animated truck on a road.
- Title and a two-line message.
- Live countdown (`HH : MM : SS`) to the end of the window.
- Progress bar with a moving truck, plus a **Check Status** button (reloads the page).
- The layout is sized from the screen height, so it **never scrolls** on any
  device. On very short screens (landscape phones) the truck, message and
  footer are hidden to make room.
- When the window ends, the page closes and the app reopens automatically.

## How it works

`MaintenanceGate` keeps a `now` value updated every second. Outside the window
it simply renders its children. Inside the window it renders the maintenance
page **instead of** the children, so the app is unmounted: no UI, API calls or
timers from the app run.

## Reusing it somewhere else

All config values can be overridden with props, so you can gate any subtree:

```tsx
<MaintenanceGate
  start="10-10-2026 03:00:00 PM"
  durationMinutes={30}
  title="Reports Under Maintenance"
  message="Reports will be back shortly."
>
  <ReportsPage />
</MaintenanceGate>
```

Props: `start`, `durationMinutes`, `enabled`, `title`, `message`. Any prop left
out falls back to `MAINTENANCE_CONFIG`.

## Optional sections (currently hidden)

`MaintenanceGate.tsx` contains a commented-out block (search for
"Hidden for now") with two extra sections: the Started / Expected back /
Duration cards and the "Shipments are safe / Tracking resumes / No data loss"
cards. Remove the `{/*` and `*/}` around it to show them. The `fmt` helper is
used only by that block.

## Testing locally

1. Set `START` to a time a few minutes in the past (or now) and keep
   `DURATION_MINUTES` large, e.g. `120`.
2. Run `npm run dev` and open the app: the maintenance page should appear.
3. Resize the browser (phone, tablet, desktop, short landscape) and check there
   is no scrollbar.
4. Set `START` to a past time with a short duration (or `ENABLED: false`) and
   confirm the app loads normally.

Remember to put the real window back before deploying.

## Limitations

- **Frontend only.** It does not stop anyone who calls the API directly. If the
  downtime must be enforced, the backend should also reject requests during the
  window.
- **Uses the user's device clock** to decide whether the window is active, so a
  wrong device clock shows or hides it at the wrong time. The times shown on the
  page are always IST.
- The window is hardcoded, so changing it needs a new frontend deployment.

## After the downtime

The page disappears on its own once the window ends. Afterwards you can leave
the config as is (it will never show again) or set `ENABLED: false`. Update
`START` and `DURATION_MINUTES` for the next downtime.
