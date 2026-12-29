---
title: Eight playgrounds in one night
date: 2026-12-29
---

This post was going to be about a hi-hat.

I had a lot of fun designing [Form](https://formic.id), a little postfix programming language, and very little inclination to write programs in it. Turns out LLMs are quite good at it.

Yesterday evening I had [an interactive VM](https://formic.id/toy). A little after 5 this morning, with a few coding agents working in parallel, I'd shipped a stupid number of projects. Here's what I found in the git log.

## 22:20

[Conway's Game of Life](https://formic.id/life). Pause it, clear the board and draw three cells in a row. The two ends turn yellow and two empty cells turn blue. You're looking at two generations at once. Step through a few and you'll see why it's called a blinker.

While we were at it, we replaced the Nim implementation of the VM, STORM, with one [written directly in WebAssembly's text format](https://github.com/pcarrier/forms/tree/main/wat). The resulting module takes 7,989 bytes over the wire with Brotli.

## 00:19

[Form beats](https://formic.id/beats#preset=chiptune). Finally, the hi-hat.

```text
"x.X." [ "x.Xx" "x.X." "xxX." ] five choose + twice
```

Append one of three patterns to `x.X.` and play the result twice. `X` is an accent, `x` a regular hit and `.` a rest.

Why `five`? I number my random choices. The kick gets `two`, so I can fiddle with it all I want without changing the hats. Same seed, same bar, same hats.

You can edit the definition of `twice` in the same notebook.

```text
twice ( dup + )
four-times ( twice twice )
```

`dup` copies the top of the stack. On strings, `+` concatenates. You can find both in [STORK](https://formic.id/stork.stor), the first thing we feed the VM to give it a vocabulary.

We also got [a vocoder and a singing synthesizer to answer each other](https://formic.id/beats#preset=voices).

## 03:00

[Form an ant colony](https://formic.id/ants). Pick an ant and step through its last decision.

An ant can answer five yes/no questions. Am I carrying food? Can I smell any? Is there a trail? Am I blocked? Am I feeling curious?

That gives us the luxury of running your program on *every possible input* each time you edit it. All 32 of them.

## 03:48

[Form shapes](https://formic.id/plot#preset=dragon&v.folds=15). Hit Trace to draw a dragon curve in 32,768 strokes.

I wanted to be able to play with the number of folds. Here's the bit of the program that gives me a slider.

```text
[ folds 0 15 1 ] #u32 10 slider
```

We ended up using the same `slider` word for the singer's vibrato and, a little later in the night, the number of arms on HypnoToad.

## 05:04

Four more in [one commit](https://github.com/pcarrier/forms/commit/9050754).

[Form text](https://formic.id/text#preset=night&seed=42). The phone rings in a hotel lobby. It's you, eight minutes from now. Ask for proof and the seed goes from 42 to [10042](https://formic.id/text#preset=night&seed=10042). The last four digits pick the world. The rest tell you where you are in the story.

[Form a factory](https://formic.id/factory). You receive three crates, `A B C`. The customer ordered `A C B B`. You've got a conveyor belt and six machines. One of them is our old friend `dup`. [The conveyor belt is the VM's data stack.](https://formic.id/factory#order=1&program=swap+dup)

[Form a picture](https://formic.id/picture). I asked whether we could run STORM in a GPU shader.

<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.5em">
  <a href="https://formic.id/picture#preset=sunset"><img src="/assets/formic/sunset.png" alt="Sunset reflected in purple waves"></a>
  <a href="https://formic.id/picture#preset=hypnotoad"><img src="/assets/formic/hypnotoad.png" alt="HypnoToad's three interlocking spirals"></a>
  <a href="https://formic.id/picture#preset=saturn"><img src="/assets/formic/saturn.png" alt="Saturn and its rings"></a>
</div>

We could. For HypnoToad, the GPU had to interpret the same 104 Form instructions for every pixel. At 3840 × 2160, that's 862,617,600 instructions per frame.

So we wrote [a compiler in Form](https://formic.id/sources/src/picture/pack.stor) that turns Form into GLSL. A Form `if` becomes a GLSL `if`. The compiler checks that both branches leave the same number of values on the stack, with the same types in the same order.

Try [`x dup y`](https://formic.id/picture#code=x+dup+y). Red and green both get the horizontal coordinate. Blue gets the vertical one. Open *Inside the shader* → *Generated GLSL* to see what we hand to WebGL. There's `dup` again, this time spelled `s1 = s0;`.

There are 24 pictures to play with. Try the middle one in fullscreen. Drag a slider and the picture changes without recompiling the shader. We pass the slider values as uniforms.

[Form yourself](https://formic.id/yourself). Run a program, take its output as the next program, repeat. Here's a particularly unproductive use of this facility.

```text
[ >stor '\ndup\neval + ]
dup
eval
```

`dup` leaves two copies of the quotation on the stack. `eval` runs one. It prints the other as source and appends the two lines you see underneath it.

When I [wrote about BEST](/posts/best/), I promised to describe the layers above it. Two years later I've got a 33-byte program that describes itself.
