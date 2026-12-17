// Fastest Bulk IBAN Validator — champion version.
//
// One pass over the input bytes. Each line is handled in two phases: a head
// loop for the first four stripped characters (two letters, two check
// digits) and a tight body loop for the rest, so the hot loop carries no
// position branches. A multiplier/value table classifies every byte:
// digits multiply the running number by 10, letters (either case) by 100
// and add 10..35, everything else is 0 and dooms the line.
//
// The checksum never materialises the rearranged number. The head LLdd is
// kept as its own value (at most 353599) and the body accumulates as a
// digit stream; the rearranged number is body * 10^6 + head, and
// 10^6 mod 97 = 27, so the line passes when (body % 97 * 27 + head) % 97
// is 1. The body is reduced mod 97 only once it passes 21474836, the
// largest threshold that keeps every intermediate inside int32
// (21474836 * 100 + 35 < 2^31) while reducing only every few characters.
//
// A line that is already doomed — a non-letter among the first two
// characters, a letter in the check digits, punctuation or a non-ASCII
// byte anywhere, or more than 34 stripped characters — is abandoned
// immediately and the rest of the line is skipped with a native search
// for the next newline. Answers go into one preallocated buffer, eleven
// bytes per input byte being a safe upper bound (every line holds at
// least its newline, and no answer is longer than "XX INVALID\n").
//
// CommonJS require on purpose: cold-start is part of the score and the
// ESM loader costs measurably more than require for one builtin module.
const fs = require('node:fs');
const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = fs.readdirSync(inDir)[0];
const buf = fs.readFileSync(inDir + '/' + name);
const n = buf.length;
const out = Buffer.allocUnsafe(n * 11 + 11);

const mul = new Array(256).fill(0);
const val = new Array(256).fill(0);
for (let d = 0; d < 10; d++) { mul[48 + d] = 10; val[48 + d] = d; }
for (let l = 0; l < 26; l++) {
  mul[65 + l] = 100; val[65 + l] = 10 + l;
  mul[97 + l] = 100; val[97 + l] = 10 + l;
}

let o = 0;
let i = 0;
while (i < n) {
  let c1 = 88; // 'X'
  let c2 = 88;
  let head = 0;
  let body = 0;
  let pos = 0; // stripped characters seen on this line
  let bad = 0; // 1 = XX INVALID, 2 = CC INVALID, decided early
  // Head: positions 0..3.
  while (pos < 4 && i < n) {
    const b = buf[i++];
    if (b === 32) continue;
    if (b === 10) break;
    const m = mul[b];
    const v = val[b];
    if (pos < 2) {
      if (m !== 100) { bad = 1; break; }
      if (pos === 0) c1 = b & 223; else c2 = b & 223;
      head = head * 100 + v;
    } else {
      if (m !== 10) { bad = 2; break; }
      head = head * 10 + v;
    }
    pos++;
  }
  if (bad !== 0) {
    const e = buf.indexOf(10, i);
    i = e < 0 ? n : e + 1;
  } else if (pos === 4) {
    // Body: position 4 to the end of the line.
    while (i < n) {
      const b = buf[i++];
      const m = mul[b];
      if (m !== 0) {
        body = body * m + val[b];
        if (body > 21474836) body %= 97;
        if (++pos > 34) {
          bad = 2;
          const e = buf.indexOf(10, i);
          i = e < 0 ? n : e + 1;
          break;
        }
      } else if (b === 32) {
        continue;
      } else if (b === 10) {
        break;
      } else {
        bad = 2;
        const e = buf.indexOf(10, i);
        i = e < 0 ? n : e + 1;
        break;
      }
    }
  }
  if (bad === 1 || pos < 2) {
    out[o++] = 88; out[o++] = 88; out[o++] = 32;
    out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65;
    out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
  } else if (bad === 2 || pos < 15 || (body % 97 * 27 + head) % 97 !== 1) {
    out[o++] = c1; out[o++] = c2; out[o++] = 32;
    out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65;
    out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
  } else {
    out[o++] = c1; out[o++] = c2; out[o++] = 32;
    out[o++] = 86; out[o++] = 65; out[o++] = 76; out[o++] = 73;
    out[o++] = 68; out[o++] = 10;
  }
}
fs.writeFileSync(outDir + '/' + name.replace(/\.in$/, '.out'), out.subarray(0, o));
