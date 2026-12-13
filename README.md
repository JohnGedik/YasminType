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
```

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
3. In Supabase Authentication, enable email and Google sign-in. Set the site URL to `https://yasmin-type.app` and add `https://yasmin-type.app/en`, `https://yasmin-type.app/tr`, `https://yasmin-type.app/az`, and `https://yasmin-type.app/es` to the redirect allow list, along with corresponding localhost URLs for testing. Configure Google OAuth credentials and the Supabase callback URL shown in the Google provider settings in Google Cloud. Configure an appropriate email sender for production.
4. Add the same **public** variables to the Vercel project and redeploy. Next.js embeds these values at build time; changing them requires a new build.

Email sign-in uses a PKCE magic link, which must be opened in the same browser and device where it was requested. Google returns to the application after authentication. Account setup, provider credentials, allowed redirects, email delivery, and the migration must be configured and tested in the new Supabase project; this repository does not provision them.

Guests remain fully functional without these settings. Once signed in, progress in all languages syncs automatically. When existing device and account data differ, choose which copy to keep; the app never adds their statistics together. A new, empty account also asks before copying existing device progress. Concurrent account updates are revision-checked; a conflict requires another choice. Sync errors leave device progress in place and provide a retry. Signing out leaves progress on the device; avoid shared devices or reset local progress when appropriate. Resetting or importing while signed in also syncs the change to the account.

Export a JSON backup before replacing progress. Import validates the file and asks before replacing all language progress. Older English/Turkish backups and cloud rows remain supported: missing Azerbaijani progress starts fresh, while malformed Azerbaijani records are rejected. No database migration is needed for the additional language because the existing progress column is JSON. The downloaded file is not encrypted, so store it somewhere private. Theme, sound, and language preferences remain device-specific.

## Practice and scoring

YasminType initially selects Azerbaijani Latin Q for Azerbaijani browser languages, Turkish Q for Turkish, Spanish for Spanish browser locales, and English QWERTY otherwise. Use the EN | TR | AZ | ES controls to switch languages; an explicit choice takes precedence over the browser language, and each language's progress is stored separately. Switching during an unfinished lesson requires confirmation. Select the corresponding keyboard layout in your operating system or mobile keyboard; the website cannot change the device layout for you.

Azerbaijani has 19 progressive levels, localized coaching and lessons, and locale-aware İ/i and I/ı handling. It uses the [Azerbaijani Latin Q layout](https://kbdlayout.info/kbdazel) (Windows `0000042c`), not the separate non-Q “Azerbaijani (Standard)” layout. Its top letter row is `q ü e r t y u i o p ö ğ`; the home row ends with `l ı ə`.

Drills use only unlocked keys and spaces, revisiting each newly introduced key regularly and favoring real words and short phrases when possible. At the end of a lesson, missed target keys can be practiced in a focused drill; focused drills do not change scores or unlock levels. The timer pauses while the tab is hidden. WPM uses currently correct characters divided by five and active minutes, so erased characters do not count. Accuracy counts all character attempts, including corrected mistakes; backspaces are not character attempts. Advancement requires at least 95% unrounded accuracy and the level's unrounded WPM target. Use “How to practice” to reopen the first-visit guide.

The progress display includes mastered levels, the last five completed lessons, and the current local-calendar-day streak. Earlier saved progress and scores are retained; older scores are not recalculated, and the final level must be passed again to mark it mastered because older data did not record that distinction. Sound is off by default; use the speaker button to enable optional synthesized typewriter sounds. The browser remembers the setting. Audio plays asynchronously, but output latency depends on the device and browser.

The practice workspace fits the available viewport below the header. During an active lesson it stays pinned, and overflowing lesson text scrolls internally to keep the current character visible. Short screens use a compact virtual keyboard; progress and account controls remain below the workspace.

## Search visibility

English (`/en`), Turkish (`/tr`), Azerbaijani (`/az`), and Spanish (`/es`) are separate statically rendered pages, with localized HTML language, titles, descriptions, visible introductory content, FAQs, and crawlable language links. Explicit language URLs take precedence over saved preferences or browser language. The root URL selects a language in the browser; old authentication callbacks at the root still work.

Canonical URLs and reciprocal `hreflang` links use `https://yasmin-type.app`, with the root as `x-default`. The sitemap lists all canonical language pages. Robots allow crawling, and WebApplication structured data and a generated social sharing image describe the tutor without invented ratings.

Before launch, attach **yasmin-type.app only to the YasminType Vercel project**, verify HTTPS and redirect alternate hostnames to that domain, and update Supabase's redirect allow list. Submit `https://yasmin-type.app/sitemap.xml` in Google Search Console and Bing Webmaster Tools, and inspect `/en`, `/tr`, and `/az`. Vercel preview deployment indexing protection should remain enabled. These changes make the pages crawlable; search engines determine indexing and rankings, which cannot be guaranteed.

## Web Analytics

Vercel Web Analytics is integrated in the shared document for all language pages. Enable **Web Analytics** in the **YasminType** Vercel project's dashboard, then deploy these changes. Do not change MacroMetals' analytics settings. Live collection requires the Vercel dashboard setting and a deployment; local validation alone cannot confirm dashboard data.

The integration records page views without custom events or user identifiers. A `beforeSend` filter removes all query strings and fragments, including authentication callback codes. Typing contents, email addresses, lesson results, and saved progress are not passed to analytics.
