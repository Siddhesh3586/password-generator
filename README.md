# TaalaDost — Password Generator

Mazboot taala, ek click. A premium, mobile-first password & passphrase generator that runs entirely in the browser.

## Features
- Password mode: length 8–64, uppercase/lowercase/numbers/symbols toggles, exclude confusing characters (0O1l…)
- Passphrase mode: 3–8 words, capitalize / number / symbol options, separator choice
- Secure randomness via `crypto.getRandomValues` with rejection sampling (no modulo bias)
- Strength meter with entropy bits and a clearly-labelled brute-force time estimate
- Scramble-in animation, colour-coded digits/symbols, one-tap copy
- 5 fresh options at once; recent history in localStorage (masked by default, one-tap clear)

## Privacy
Nothing is sent to any server. History lives only in your browser's localStorage — clear it on shared devices.

Built with plain HTML/CSS/vanilla JS. No dependencies.
