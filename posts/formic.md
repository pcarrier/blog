---
title: From BEST to beats
date: 2026-12-29
---

When I [wrote about BEST](/posts/best/) a couple of years ago, I said I was looking forward to describing the layers above it.

[Have a listen.](https://formic.id/beats#preset=chiptune)

I had a lot of fun designing a little postfix language and very little inclination to write programs in it. Turns out LLMs are quite good at picking up small esoteric languages. That got me working on [Formic](https://formic.id) again.

In an evening, agents helped me build [Form Beats](https://formic.id/beats), a live coding environment for music, and rewrite STORM, the virtual machine, [in WebAssembly](https://github.com/pcarrier/forms/tree/main/wat). It's considerably faster than my Nim implementation. The whole VM fits in 15,611 bytes, or 7,442 with Brotli.

Here's how the hi-hat part of the chiptune starts.

```text
"x.X." [ "x.Xx" "x.X." "xxX." ] five choose + twice
```

Play `x.X.`, pick one of three answers, concatenate the two and play the result twice. `X` is an accent, `x` a regular hit and `.` a rest.

Why `five`? It's the number I gave this particular decision. The kick gets `two`. I can fiddle with the kick all I want without changing the hats.

The other inputs to `choose` are the bar number and a seed. In the first block, change `89` to `92` and press Ctrl+Enter or ⌘+Enter. At bar zero, you can see an extra hit sneak in just before every other accent. Go forward a few bars and come back. Same hats.

The [PRNG example in the toy VM](https://formic.id/toy) and all eight pieces use the same `xorshift64*`. [Jungle](https://formic.id/beats#preset=jungle) makes the drums and sub agree on where to cut the break. [Glass](https://formic.id/beats#preset=glass) sets five hammers loose on nineteen bells.

A few lines further down the hi-hat part, all that careful decision-making goes out the window.

```text
boss? [ drop "Xxxx" four-times ] when
```

Come the boss fight, we drop whatever the hi-hat was going to play and repeat `Xxxx` four times. Try replacing the middle two hits with rests (`X..x`).

Below the score, under _Scales, rhythms and harmony_, you'll find the definition of `four-times`.

```text
twice ( dup + )
four-times ( twice twice )
```

Keep going and you can change how notes are scheduled, how the filter sweeps, even how the frequencies are spaced on the spectrogram.

I also wondered how fast this thing was next to Ruby. [Conway's Game of Life](https://formic.id/life) managed 1,009 frames/s on my Ryzen 9 7950X3D. CRuby 3.4.13 did 1,823, or 2,365 with YJIT. That includes generating the drawing commands and serializing them to JSON. The [benchmark](https://github.com/pcarrier/forms/blob/main/benchmarks/cruby.mjs) checks all 50 frames byte for byte and leaves the browser out of it.

The gap widens for arithmetic. With YJIT off, Ruby was about 3 times as fast at generating random numbers, 12 times as fast at recursive Fibonacci and 18 times as fast at factorial. These are medians of ten runs after three warmups, with STORM running under Node 24.22.2.

One consolation. In the very same editor as the hi-hat, expand [Stork · primitives and control flow](https://formic.id/stork.stor). `when` is just an `if` with an empty `else` branch.

```text
if   ( [ ] swap rpush swap rpush swap >u8 get eval )
when ( [ ] if )
```

Where else can you redefine `if` halfway through a tune?
