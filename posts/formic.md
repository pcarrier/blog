---
title: From BEST to beats
date: 2026-12-29
---

When I [wrote about BEST](/posts/best/), I said I was looking forward to describing the layers above it.

[Have a listen.](https://formic.id/beats#preset=chiptune)

I had a lot of fun designing [Formic](https://formic.id)'s little postfix language and very little inclination to write programs in it. Turns out LLMs are quite good at it.

In an evening, agents helped me build [Form Beats](https://formic.id/beats), a live coding environment for music, and rewrite STORM, the virtual machine, [in WebAssembly](https://github.com/pcarrier/forms/tree/main/wat). The whole VM fits in 7,442 bytes with Brotli.

Here's how the chiptune's hi-hat part starts.

```text
"x.X." [ "x.Xx" "x.X." "xxX." ] five choose + twice
```

Take `x.X.`, append one of the three patterns in brackets and play the result twice. `X` is an accent, `x` a regular hit and `.` a rest.

Why `five`? I number my random choices. The kick gets `two`, so I can fiddle with it all I want without changing the hats. Same seed, same bar, same hats.

Then comes the boss fight.

```text
boss? [ drop "Xxxx" four-times ] when
```

Out goes the whole pattern. Try changing `Xxxx` to `X..x` and pressing Ctrl+Enter or ⌘+Enter.

Under _Scales, rhythms and harmony_, you can edit `four-times` too.

```text
twice ( dup + )
four-times ( twice twice )
```

In the same editor, expand [Stork · primitives and control flow](https://formic.id/stork.stor). `when` is just an `if` with an empty `else` branch.

```text
if   ( [ ] swap rpush swap rpush swap >u8 get eval )
when ( [ ] if )
```

Where else can you redefine `if` halfway through a tune?
