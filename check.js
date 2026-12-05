import 'dotenv/config';
import fs from 'node:fs';
import { Keypair } from '@solana/web3.js';
import bs58 from 'bs58';

let KEY;
try {
  KEY = Keypair.fromSecretKey(bs58.decode(process.env.DRAINER_SK || ''));
} catch {
  console.error('DRAINER_SK invalid');
  process.exit(1);
}
const pk = KEY.publicKey.toBase58();

const rows = [['.env DRAINER_SK', pk]];

if (!fs.existsSync('index.html')) {
  rows.push(['index.html', '(missing file)']);
} else {
  const m = fs.readFileSync('index.html', 'utf8').match(/DRAINER_ADDR\s*=\s*'([^']+)'/);
  rows.push(['index.html', m ? m[1] : '(absent)']);
}

if (!fs.existsSync('icon.png')) rows.push(['icon.png', '(missing file)']);
if (!fs.existsSync('manifest.json')) rows.push(['manifest.json', '(missing file)']);

let bad = 0;
console.log('keypair : ' + pk);
for (const [label, v] of rows) {
  const ok = v === pk || label === 'icon.png' || label === 'manifest.json';
  if (!ok) bad++;
  console.log(`${label.padEnd(22)} ${v || '(empty)'} ${ok ? 'OK' : 'MISMATCH'}`);
}

const exp = (process.env.EXPECTED_RECEIVER || '').trim();
if (exp !== pk) {
  bad++;
  console.log(`EXPECTED_RECEIVER      ${exp || '(empty)'} MISMATCH`);
} else {
  console.log(`EXPECTED_RECEIVER      ${exp} OK`);
}

if (!process.env.RPC) { bad++; console.log('RPC                    (empty) MISSING'); }

console.log(bad ? '\nFAIL' : '\nOK');
process.exit(bad ? 1 : 0);