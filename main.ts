// Fastest Bulk IBAN Validator — baseline version.
// Straightforward implementation of the brief: strip spaces, upper-case,
// check the shape with a regular expression, and take the rearranged
// number mod 97 with BigInt. Correct, but slow; the champion revision
// replaces this with a single byte scan.
const fs = require('node:fs');
const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = fs.readdirSync(inDir)[0];
const text = fs.readFileSync(inDir + '/' + name, 'utf8');
const lines = text.split('\n');
if (lines.length > 0 && lines[lines.length - 1] === '') lines.pop();

const answers = [];
for (const line of lines) {
  const s = line.replace(/ /g, '').toUpperCase();
  if (!/^[A-Z]{2}/.test(s)) {
    answers.push('XX INVALID');
    continue;
  }
  const cc = s.slice(0, 2);
  let valid = s.length >= 15 && s.length <= 34 &&
    /^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(s);
  if (valid) {
    const rearranged = s.slice(4) + s.slice(0, 4);
    let digits = '';
    for (const ch of rearranged) {
      digits += ch >= 'A' && ch <= 'Z' ? String(ch.charCodeAt(0) - 55) : ch;
    }
    valid = BigInt(digits) % 97n === 1n;
  }
  answers.push(cc + (valid ? ' VALID' : ' INVALID'));
}
fs.writeFileSync(
  outDir + '/' + name.replace(/\.in$/, '.out'),
  answers.length ? answers.join('\n') + '\n' : ''
);
