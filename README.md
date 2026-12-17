# Fastest Bulk IBAN Validator in Node

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/Frrostless/makefun-iban-2043/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/Frrostless/makefun-iban-2043/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Validates IBAN candidates in bulk, one per line: spaces are stripped and
letters upper-cased, then a line is valid when it is 15 to 34 characters,
matches `^[A-Z]{2}\d{2}[A-Z0-9]+$`, and the ISO 13616 mod-97 checksum of
the rearranged number is 1. Each line answers `CC VALID` or `CC INVALID`,
or `XX INVALID` when the first two characters are not both ASCII letters.

The champion version is a single byte scan over the input buffer: a
multiplier/value table classifies each byte, the body accumulates as a
digit stream reduced mod 97 only past 2e7 (keeping every intermediate
inside int32), lines that are already doomed (bad leading letters, bad
check digits, punctuation, non-ASCII, over 34 characters) are abandoned
with a native search for the next newline, and answers are written into
one preallocated buffer. The first commit is a straightforward baseline
(string functions plus BigInt) kept for comparison.

## Run it

```sh
node main.ts
```

Reads the only file in `/input` (or `$MAKEFUN_INPUT_DIR`) and writes the
answers to the same-named `.out` file in `/output` (or
`$MAKEFUN_OUTPUT_DIR`).

## Bounty

https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9
