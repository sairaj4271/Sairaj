/**
 * QR code for the published invitation.
 *
 *   npm run qr -- https://your-published-address
 *   (or set VITE_SITE_URL in .env.local and run `npm run qr`)
 *
 * Writes qr/wedding-invitation-qr.png (print quality, 1600px) and .svg, in deep wine on
 * ivory with high error correction. Refuses localhost / non-https addresses.
 */
import { readFileSync, mkdirSync } from 'node:fs';
import QRCode from 'qrcode';

function fromEnvFile() {
  for (const f of ['.env.local', '.env']) {
    try {
      const m = /^\s*VITE_SITE_URL\s*=\s*(.+?)\s*$/m.exec(readFileSync(f, 'utf8'));
      if (m) return m[1].replace(/^["']|["']$/g, '');
    } catch {
      /* file missing */
    }
  }
  return undefined;
}

const outDir = process.argv[3] ?? 'qr';
const url = (process.argv[2] ?? process.env.VITE_SITE_URL ?? fromEnvFile() ?? '').trim();

let parsed;
try {
  parsed = new URL(url);
} catch {
  console.error('Give the published invitation URL: npm run qr -- https://your-published-address');
  process.exit(1);
}
if (parsed.protocol !== 'https:' || /^(localhost|127\.|\[::1\])/.test(parsed.hostname)) {
  console.error(`Refusing "${url}": use the live https address guests will open.`);
  process.exit(1);
}

const opts = { errorCorrectionLevel: 'H', margin: 4, color: { dark: '#4a0f18', light: '#fffaf2' } };
mkdirSync(outDir, { recursive: true });
await QRCode.toFile(`${outDir}/wedding-invitation-qr.png`, parsed.href, { ...opts, width: 1600 });
await QRCode.toFile(`${outDir}/wedding-invitation-qr.svg`, parsed.href, { ...opts, type: 'svg' });
console.log(`QR code for ${parsed.href} written to ${outDir}/wedding-invitation-qr.png and .svg`);
