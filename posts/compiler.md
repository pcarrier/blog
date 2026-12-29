---
title: How much does swap cost?
titlehtml: How much does <code>swap</code> cost?
date: 2026-12-30
css: |
  #swaps {
    margin: 1.25em 0;
    background: #171717;
    color: #eee;
    border-radius: var(--border-radius);
    overflow: hidden;
  }
  #swaps canvas { display: block; width: 100%; height: auto; }
  #swaps figcaption { padding: .8em; }
  #swaps div {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: .4em;
    flex-wrap: wrap;
  }
  #swaps div + div { margin-top: .8em; }
  #swaps button, #swaps a {
    padding: .4em .65em;
    color: inherit;
    border-radius: .25em;
    cursor: pointer;
    font: .9em system-ui, sans-serif;
  }
  #swaps button { background: #292929; border: 1px solid #666; }
  #swaps button:hover { border-color: white; }
  #swaps [data-tail] { font-family: ui-monospace, monospace; }
  #swaps [aria-pressed="true"], #swaps mark {
    background: #ffed50;
    color: #171717;
    border-color: #ffed50;
  }
  #swaps #animate { margin-left: auto; min-width: 5em; }
  #swaps a { color: #8cebc9; padding: 0; text-decoration: underline; }
  #swaps a:hover { background: transparent; color: white; }
  #swaps output { display: flex; gap: .4em; font-family: ui-monospace, monospace; }
  #swaps mark { border-radius: .12em; }
  @media (max-width: 31em) {
    #swaps button { font-size: .8em; padding: .5em .35em; }
    #swaps #animate { min-width: 4em; }
    #swaps output { gap: .3em; font-size: .9em; }
  }
  @media (max-width: 24em) {
    #swaps #animate, #swaps output, #swaps a {
      flex-basis: 100%;
      justify-content: center;
      text-align: center;
    }
  }
---

I added one word to [HypnoToad](https://formic.id/picture#preset=hypnotoad&renderer=wasm). At 3840 × 2160 the shader runs 8,294,400 times per frame. How much work did I just give my CPU?

Try `swap`. Then try `swap swap`.

<figure id="swaps" hidden>
  <canvas width="640" height="320" aria-label="Three interlocking spirals drawn by the selected WebAssembly shader"></canvas>
  <figcaption>
    <div role="group" aria-label="Append to the shader or play the animation">
      <button data-tail="">original</button>
      <button data-tail="swap">swap</button>
      <button data-tail="swap swap">swap swap</button>
      <button id="animate">Play</button>
    </div>
    <div>
      <output aria-label="Last nine bytes of the selected module in hexadecimal"></output>
      <a download></a>
    </div>
  </figcaption>
</figure>
<script type="module" src="/assets/compiler/swap.js"></script>

[The program](https://formic.id/sources/src/picture/hypnotoad.stor) leaves three numbers on the stack, red, green and blue. `swap` exchanges the top two. Green and blue trade places.

Under the picture are the last nine bytes of the WebAssembly module drawing it. To get them I picked WebAssembly in [Form a picture](https://formic.id/picture#preset=hypnotoad&renderer=wasm), opened **Inside the shader** and downloaded [the original](/assets/compiler/hypnotoad.wasm). I added `swap` on a line of its own and [downloaded it again](/assets/compiler/swap.wasm).

Both files are **961 bytes**. Two bytes differ, at offsets 955 and 957. With a second `swap` I got the original file back, byte for byte.

## Where did it go?

I wrote [a compiler for Form](https://formic.id/#compiler) in WebAssembly's text format, WAT. It has a stack of its own. By the end of HypnoToad it knows exactly where to find all three colors. Red is in local variable 20, green in 37 and blue in 55.

In hex that's `14`, `25` and `37`. The byte `20` means `local.get`. Now you can read the end of the file.

```text
20 14   local.get 20   red
20 25   local.get 37   green
20 37   local.get 55   blue
10 06   call 6         pack the pixel
0b      end
```

The compiler runs [the interpreter's implementation of `swap`](https://github.com/pcarrier/forms/blob/7f3832f/wat/storm.wat#L48) once, on references to locals 37 and 55. It then emits the same three loads in a different order. **Zero extra instructions per pixel.**

I quite like that I didn't have to teach it that two swaps cancel out.

## Two programs that read Form

I already had [STORM](https://formic.id/#storm), an interpreter written in WAT. Adding a compiler to everyone’s download would have been a particularly silly way to celebrate [getting the interpreter under 8 KiB](/posts/storm/).

So I [build two modules from the same sources](https://github.com/pcarrier/forms/blob/main/compiler/build.mjs). Both get the reader and the code that manipulates Form values. Both use the same definitions of the standard words. Binaryen throws away whatever each module doesn't call. Compressed with Brotli, STORM comes to 7,981 bytes and the compiler to 7,647. This page loads neither.

The compiler [writes Wasm bytes directly](https://github.com/pcarrier/forms/blob/main/compiler/emit.wat). I only need Binaryen on the machine building the site. Your browser can compile a shader, instantiate it and give you the very file it's running.

I put [the loop over the pixels](https://github.com/pcarrier/forms/blob/main/compiler/raster.wat) in that file too. One call from JavaScript can draw the whole frame. JavaScript supplies `sin`, `cos`, `atan2` and `log` and puts the result on a canvas.

## How long can I keep doing this?

A Wasm local has a type. Suppose an `if` leaves a double on the stack on one path and a string on the other. What type do I give that local? What if one path leaves two values?

For the small modules I insist that the two paths agree. At the top of a `while` loop I assign a local to each value on the stack. The body has to give me back the same number of values of the same types. I can then compile it once and jump back to the top.

Here's a snag. What if the loop body ends in `swap`? If I copy the first local into the second and then the second into the first, I've just implemented `drop dup`. So [I load all the values that move before I store any of them](https://github.com/pcarrier/forms/blob/main/compiler/compile.wat). A swap across a loop boundary can cost instructions after all.

## Twelve bytes

In [the playground](https://formic.id/toy), try **compile &amp; run Wasm** on each of these programs.

```text
#u8 3 #u8 4
```

```text
#u8 3 #u8 4 swap
```

I got **20,989 and 21,001 bytes**. What on earth happened?

My small modules return one value. Both of these programs leave two. For general Form programs I link a copy of STORM into the output. The browser only fetches [the template](https://github.com/pcarrier/forms/blob/main/compiler/dynamic-runtime.wat) when it needs it.

Five of the extra bytes are the space and the word `swap`. Form lets a program inspect and even replace its remaining instructions, so I keep the source in the module and read it into an instruction stream at startup.

Here are the other seven.

```text
41 2f      i32.const 47   roll
41 01      i32.const 1    depth
10 92 01   call 146       stack operation
```

[The compiler](https://github.com/pcarrier/forms/blob/main/compiler/dynamic.wat) emits a direct call for each top-level instruction it recognizes. The function above checks that the next instruction still means “bring the second item to the top”. There's a good reason to check.

```text
{ swap ( drop dup ) } enter
#u8 3 #u8 4 swap leave
```

I get two threes. The check failed, so STORM ran my new definition. The download includes the interpreter. It still needs the host for number formatting, parsing floats, exponentiation and any words the host provides.

Try **doublings** in the playground. A recursive word writes a little program that doubles a number four times. It keeps a copy on the stack so you can see exactly what `eval` ran to turn 3 into 48.

```text
[ dup + dup + dup + dup + ] #u32 48
```

## Where to draw the line

For [Conway's Game of Life](https://formic.id/life) I can choose a much better boundary than the end of the program. I know exactly what a generation needs. Give me the dimensions and a list of live cells.

[The Form code](https://github.com/pcarrier/forms/blob/main/src/life-step.stor) gives each live cell nine points and each of its eight neighbors one. An empty cell can score at most eight. Three means birth, eleven or twelve mean survival. A single number tells me both whether a cell was alive and whether it will be.

I compile the tally into a 2,758-byte module. The rule has only eighteen possible inputs, so I run the compiled rule once for each, then look up the answers. STORM still handles clicks, templates and drawing commands. Open the debugger and it runs the same tally and rule in Form so you can step through them.

I also tried [the program that listens to a phone keypad](/posts/storm/). Same [Form source](https://github.com/pcarrier/forms/blob/main/benchmarks/vms/tones.stor). Listening to 100 milliseconds of 5 took **406 µs in STORM and 11 µs compiled**.

One last experiment. Add `-` to the end of both two-number programs. Now each returns a single byte. Both modules shrink to **717 bytes**.

And `swap` is free again.
