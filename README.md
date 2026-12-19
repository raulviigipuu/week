# week
Week number

Some useful info about current date.

`public/` is fully deployable as static assets. Tests and tooling files are kept outside `public/`.

## Testing

Prerequisites:
- Node.js 18+ (includes `node --test`)
- npm

Run tests:

```bash
npm test
```

What this does:
- Runs `tests/date-utils.test.mjs` with Node's built-in test runner.
- Uses `TZ=America/New_York` in the test script to make DST edge-case checks deterministic.

## Deployment

Before uploading a release, update local CSS, JavaScript, and favicon URLs with a
new cache-busting version and regenerate `upload_map.json`:

```sh
jbang update.java
deploy_ftp
```

## Ideas

## Food for thought

Holiday Tracker 🇪🇪

Should support Estonian public holidays using a clean and maintainable approach (e.g. static JSON, or API with caching).

Sunrise / Sunset Times

Add sunrise and sunset times based on user location (lat/lon or city), either via:
- astronomy API (simpler, network-dependent), or
- local solar calculation (offline, no API dependency).
