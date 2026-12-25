# YasminType

A calm, responsive touch-typing tutor built with Next.js, React, TypeScript, and Tailwind CSS. Guests can practice without a backend; optional Supabase accounts sync progress across devices.

## Run locally

```powershell
npm install
npm run dev
```

Open `http://localhost:3000`.

## Quality checks

```powershell
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Browser tests run against the production build and cover locale metadata, keyboard use, backup restoration, mobile layout, and automated accessibility checks. GitHub Actions also runs a separate mock-Supabase browser suite. To run it locally, use a separate PowerShell session with fake configuration and rebuild:

```powershell
$env:NEXT_PUBLIC_SUPABASE_URL = "http://127.0.0.1:3150"
$env:NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test"
$env:PLAYWRIGHT_CLOUD_TEST = "1"
npm run build
npm run test:e2e -- tests/cloud.spec.mjs
```

The browser intercepts these requests; no Supabase project is contacted. Close that session and rebuild with your real configuration before deployment. Mock tests do not replace testing the migration, sign-in providers, or row-level security in a real test project.

Run `npm run analyze` to create a Turbopack bundle report under `.next/diagnostics/analyze`. Measure Core Web Vitals with Lighthouse locally and with field data after deployment; local scores are not real-user measurements.

## Project structure

```text
src/
  app/          App Router shell and global design system
  components/   Typing, keyboard, coach, stats, and modal UI
  lib/          Strict types, level definitions, drills, and persistence
supabase/
  migrations/   Owner-protected progress table and atomic save function
```

## Vercel and GitHub

Push this directory to a GitHub repository, then import it into Vercel with the Next.js preset. No environment variables or backend services are required for guest practice. Progress, best scores, theme, and streak state stay in browser `localStorage`.

### Optional account setup

Use a **new Supabase project for YasminType**, separate from any other application.

1. In the Supabase SQL editor for the new project, run [`supabase/migrations/20260701000000_progress.sql`](supabase/migrations/20260701000000_progress.sql). It enables row-level security for reads and uses an authenticated, revision-checked function for writes.
2. Copy [`.env.example`](.env.example) to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from the project's API settings. The legacy anon key is also supported. Never put a secret or service-role key in these public variables.
3. In Supabase Authentication, enable email and Google sign-in. Set the site URL to `https://yasmin-type.app` and add `https://yasmin-type.app/en`, `https://yasmin-type.app/tr`, `https://yasmin-type.app/az`, `https://yasmin-type.app/es`, `https://yasmin-type.app/id`, `https://yasmin-type.app/ms`, and `https://yasmin-type.app/fil` to the redirect allow list, along with corresponding localhost URLs for testing. Configure Google OAuth credentials and the Supabase callback URL shown in the Google provider settings in Google Cloud. Configure an appropriate email sender for production.
4. Add the same **public** variables to the Vercel project and redeploy. Next.js embeds these values at build time; changing them requires a new build.

Email sign-in uses a PKCE magic link, which must be opened in the same browser and device where it was requested. Google returns to the application after authentication. Account setup, provider credentials, allowed redirects, email delivery, and the migration must be configured and tested in the new Supabase project; this repository does not provision them.

Guests remain fully functional without these settings. Once signed in, progress in all languages syncs automatically. When existing device and account data differ, choose which copy to keep; the app never adds their statistics together. A new, empty account also asks before copying existing device progress. Concurrent account updates are revision-checked; a conflict requires another choice. Temporary network, rate-limit, and server errors are retried twice with backoff; other errors and exhausted retries remain visible and provide a manual retry. If a save succeeds but its response is lost, the revision check can require a conflict choice rather than silently overwrite data. Signing out leaves progress on the device; avoid shared devices or reset local progress when appropriate. Resetting or importing while signed in also syncs the change to the account.

Export a JSON backup before replacing progress. Import validates the file and asks before replacing all language progress. Older English/Turkish backups and cloud rows remain supported: missing later language records start fresh, while malformed records are rejected. The existing progress column is JSON. Older deployed clients can overwrite newer-language progress when syncing, so update all clients before relying on cloud sync for the new languages and keep a backup. The downloaded file is not encrypted, so store it somewhere private. Theme, sound, and language preferences remain device-specific.

## Practice and scoring

YasminType selects a supported language from the browser (including `tl` for Filipino), or English otherwise. Use the EN | TR | AZ | ES | ID | MS | FIL controls to switch languages; an explicit choice takes precedence over the browser language, and each language's progress is stored separately. Switching during an unfinished lesson requires confirmation. Select the corresponding keyboard layout in your operating system or mobile keyboard; the website cannot change the device layout for you. Indonesian, Malay, and Filipino use QWERTY; Filipino includes ñ, which can be entered using US International (tilde, then n) or another device input method.

Azerbaijani has 19 progressive levels, localized coaching and lessons, and locale-aware İ/i and I/ı handling. It uses the [Azerbaijani Latin Q layout](https://kbdlayout.info/kbdazel) (Windows `0000042c`), not the separate non-Q “Azerbaijani (Standard)” layout. Its top letter row is `q ü e r t y u i o p ö ğ`; the home row ends with `l ı ə`.

Drills use only the selected lesson's keys and spaces, revisiting each newly introduced key regularly and favoring real words and short phrases when possible. Use **Skip level** to move to the next lesson, or select any lesson in the map to practice ahead. Skipping an unfinished drill requires confirmation and does not record an attempt, mark lessons mastered, or grant garden rewards. Skip is disabled on the final lesson. Passing a lesson ahead earns mastery only for that lesson, not for skipped lessons; completed attempts still appear in scores, backups, and cloud sync. At the end of a lesson, missed target keys can be practiced in a focused drill; focused drills do not change scores or mastery. The timer pauses while the tab is hidden. WPM uses currently correct characters divided by five and active minutes, so erased characters do not count. Accuracy counts all character attempts, including corrected mistakes; backspaces are not character attempts. Mastery requires at least 95% unrounded accuracy and the level's unrounded WPM target. Use “How to practice” to reopen the first-visit guide.

The progress display includes mastered levels, the last five completed lessons, and the current local-calendar-day streak. Earlier saved progress and scores are retained; older scores are not recalculated, and the final level must be passed again to mark it mastered because older data did not record that distinction. Sound is off by default; use the speaker button to enable optional synthesized typewriter sounds. The browser remembers the setting. Audio plays asynchronously, but output latency depends on the device and browser.

The practice workspace fits the available viewport below the header. During an active lesson it stays pinned, except on exceptionally short screens where the page scrolls instead. Overflowing lesson text scrolls internally to keep the current character visible. Short screens use a compact virtual keyboard; progress and account controls remain below the workspace.

The optional finger guide places hands over the virtual keyboard, shows the recommended finger for the next key, and simulates a tap for typed keys on the displayed layout. It uses the selected keyboard layout; it does not detect which finger you actually use. The space bar is shown with the right thumb.

### Playful practice

After passing a lesson, the continue button receives keyboard focus: press Enter to advance to the next level. Failed lessons focus the retry button.

**Resume last lesson** restores the exact saved drill, character position, attempts, mistakes, focused keys, and active elapsed time after reloading or returning to a language. Each language has its own device-local checkpoint. Away time does not affect WPM; the timer restarts with the next keystroke. Cosmetic combos restart after a break. A completed lesson resumes as a fresh practice of that lesson, and choosing a new drill replaces the checkpoint. Checkpoints are not included in backups or cloud sync.

The **daily practice goal** is five minutes of active practice across languages on this device. Its flower fills and blooms at 5:00; hidden tabs, dialogs, and idle time before typing do not count. Time is saved locally, resets at local midnight, and never grants mastery or changes scoring. **Focus mode** is also saved on this device: it hides scenery, the decorative garden, companion animation, and combo effects while preserving typing feedback, the keyboard, and lesson progress.

Correct key presses bounce, ripple, and release small sparks; mistakes receive a subtle shake. Consecutive correct attempts build a combo, with visual multipliers at 10, 25, and 50 keys and milestone celebrations. Mistakes and backspaces reset the combo, and new drills reset the run. The rhythm meter measures consistency, not speed, and restarts after a pause of more than three seconds. Combos and stars are cosmetic: accuracy, WPM, and level unlocking are unchanged.

Yasmin cheers for combos and completed lessons, and encourages retries. Each lesson has a garden plot: locked lessons are seeds, available lessons are sprouts, and mastered lessons bloom. Completion cards show one encouragement star for a retry, two for passing, or three for passing without errors; focused practice does not award stars. These stars are session celebrations, not saved scores. Animations respect the device's reduced-motion preference.

The practice soundscape offers independently optional key sounds and synthesized garden ambience, with separate volume controls. Both are off by default; preferences are saved on this device. Ambience plays only during active practice and stops for hidden tabs, dialogs, and completed lessons. No audio files or external sound services are used.

The lesson picker is a winding garden map: mastered nodes bloom, the next recommended lesson glows, and lessons ahead are labeled for practice. Completed attempts without mastery have a distinct **Practiced** badge; **Mastered** takes precedence for lessons already passed. Skipping alone does not earn either badge. All lessons can be selected without granting mastery. It retains sequential keyboard navigation and the existing mastery requirements. A flower progress ring opens as you type. Passed lessons reveal stars flying into a miniature garden and an available-next-level badge; the continue button still accepts Enter immediately without waiting for the animation.

Soft clouds, petals, and warm garden lighting surround the practice area, with motion paused while typing. Yasmin waves, smiles, and responds through animated speech bubbles. Mastering 3 lessons in a language unlocks rose-colored flowers and a butterfly; 8 unlocks twilight flowers and fireflies. Choose colors in the garden controls. The color preference stays on this device, while eligibility comes from each language's existing mastered lessons; a locked preference displays jasmine until it is eligible again. Decorations and colors never alter scores or level access. Reduced motion disables these animations while keeping rewards and progress visible.

## Search visibility

English (`/en`), Turkish (`/tr`), Azerbaijani (`/az`), Spanish (`/es`), Indonesian (`/id`), Malay (`/ms`), and Filipino (`/fil`) are separate statically rendered pages, with localized HTML language, titles, descriptions, visible introductory content, FAQs, and crawlable language links. Explicit language URLs take precedence over saved preferences or browser language. The root URL selects a language in the browser; old authentication callbacks at the root still work.

Canonical URLs and reciprocal `hreflang` links use `https://yasmin-type.app`, with the root as `x-default`. The sitemap lists all canonical language pages. Robots allow crawling, and WebApplication structured data and a generated social sharing image describe the tutor without invented ratings.

The [multilingual practice guide](https://yasmin-type.app/typing-practice) links to each language. When substantive content changes, update `CONTENT_LAST_UPDATED` in `src/lib/seo.ts` so the sitemap's last-modified date remains accurate. The web manifest provides install icons; it does not add offline caching or a service worker.

Before launch, attach **yasmin-type.app only to the YasminType Vercel project**, verify HTTPS and redirect alternate hostnames to that domain, and update Supabase's redirect allow list. Verify deployed cache headers, submit `https://yasmin-type.app/sitemap.xml` in Google Search Console and Bing Webmaster Tools, and inspect `/en`, `/tr`, `/az`, and `/es`. Vercel preview deployment indexing protection should remain enabled. These changes make the pages crawlable; search engines determine indexing and rankings, which cannot be guaranteed.

## Web Analytics

Vercel Web Analytics is integrated in the shared document for all language pages. Enable **Web Analytics** in the **YasminType** Vercel project's dashboard, then deploy these changes. Do not change MacroMetals' analytics settings. Live collection requires the Vercel dashboard setting and a deployment; local validation alone cannot confirm dashboard data.

The integration records page views without custom events or user identifiers. A `beforeSend` filter removes all query strings and fragments, including authentication callback codes. Typing contents, email addresses, lesson results, and saved progress are not passed to analytics.
