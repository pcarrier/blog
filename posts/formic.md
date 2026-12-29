---
title: From BEST to beats
date: 2026-12-29
---

When I [wrote about BEST](/posts/best/) a couple of years ago, I said I was looking forward to describing the layers above it.

[Have a listen.](https://formic.id/beats#preset=chiptune)

I had a lot of fun designing a little postfix language and very little inclination to write programs in it. Turns out LLMs are quite good at picking up small esoteric languages. That got me working on [Formic](https://formic.id) again.

In an evening, agents helped me build [Form Beats](https://formic.id/beats), a live coding environment for music, and rewrite STORM, the virtual machine, [in WebAssembly](https://github.com/pcarrier/forms/tree/main/wat). It's considerably faster than my Nim implementation and fits in 8 KiB compressed with Brotli.

Here's a line from the hi-hat part of the chiptune.

```text
stage four = [ drop "Xxxx" four-times ] when
```

Come the boss fight, we drop whatever the hi-hat was going to play and repeat `Xxxx` 4 times. `X` is an accented hit, `x` a regular one. Try replacing the middle two hits with rests (`X..x`) and pressing Ctrl+Enter or ⌘+Enter.

Below the score, under _Scales, rhythms and harmony_, you'll find the definition of `four-times`.

```text
twice ( dup + )
four-times ( twice twice )
```

In the very same editor, expand [Stork · primitives and control flow](https://formic.id/stork.stor). `when` is just an `if` with an empty `else` branch.

```text
if   ( [ ] swap rpush swap rpush swap >u8 get eval )
when ( [ ] if )
```

Where else can you redefine `if` halfway through a tune?
