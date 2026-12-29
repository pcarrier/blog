---
title: Press 5 for a faster VM
date: 2027-12-30
prism: true
css: |
  #phone:not([hidden]) {
    display: grid;
    grid-template-columns: minmax(11em, 2fr) 3fr;
    gap: .75em 1.25em;
    background: #171717;
    color: #eee;
    padding: 1em;
    border-radius: var(--border-radius);
    font-family: ui-monospace, monospace;
  }
  .keys {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: .35em;
  }
  .keys button {
    background: #2d2d2d;
    border: 1px solid #555;
    border-radius: .3em;
    font: bold 1.2em ui-monospace, monospace;
    color: white;
    cursor: pointer;
    min-height: 2.25em;
    touch-action: manipulation;
  }
  .keys button:hover { border-color: yellow }
  .keys button:focus-visible { outline: 2px solid white; outline-offset: 1px }
  .keys button[aria-pressed=true] { color: black; background: yellow; border-color: yellow }
  .keys button:active { transform: translateY(1px) }
  .powers {
    display: grid;
    gap: .3em;
    font-size: .85em;
    color: #c8c8c8;
  }
  .powers div {
    display: grid;
    align-items: center;
    grid-template-columns: 7ch 1fr 6ch;
    gap: 1ch;
    text-align: right;
  }
  .powers div:nth-child(4) { margin-bottom: .6em }
  .powers i { height: .6em; background: #333 }
  .powers i::before {
    content: "";
    display: block;
    height: 100%;
    background: currentColor;
    transform-origin: left;
    transform: scaleX(var(--level));
  }
  .powers .peak { color: yellow }
  #phone output { grid-column: 1/-1; text-align: center; font-weight: bold }
  @media (max-width: 34em) {
    #phone:not([hidden]) { grid-template-columns: 1fr; padding: .8em }
    .powers { font-size: .8em }
    #phone output { font-size: .9em }
  }
  article:has(#phone) table { width: 100%; border-collapse: collapse }
  article:has(#phone) th, article:has(#phone) td { padding: .4em .2em; text-align: right }
  article:has(#phone) th:first-child, article:has(#phone) td:first-child { text-align: left }
  article:has(#phone) tr { border-bottom: 1px solid color-mix(in srgb, currentColor 25%, transparent) }
  article:has(#phone) tbody tr:has(td:first-child strong) { font-weight: bold; background: color-mix(in srgb, var(--link-c) 10%, transparent) }
  article:has(#phone) summary { cursor: pointer; color: var(--link-c) }
  article:has(#phone) :not(pre) > code { overflow-wrap: anywhere }
---

Press 5, then 6, then 9. Listen for the note that stays the same.

<div id="phone" hidden>
  <div class="keys" role="group" aria-label="Touch-tone keypad"></div>
  <div class="powers" aria-label="Power relative to the strongest tone"></div>
  <output aria-live="polite"></output>
</div>
<script type="module" src="/assets/storm/phone.js"></script>

5 and 6 share a row, 770 Hz. 6 and 9 share a column, 1,477 Hz. Try B. Back to 770 Hz, with 1,633 Hz for the [fourth column](https://www.ti.com/lit/an/spra066/spra066.pdf#page=7).

[This little Form program](/assets/storm/tones.stor) measures the power at each frequency in your browser. The loudest gets 0 dB.

When I started, STORM, [Form](https://formic.id)'s interpreter, took 142 ms to listen to [100 ms of 5](/assets/storm/five.wav).

## How fast can it go?

I asked the coding agents to beat [JSS](https://github.com/indent-com/jss/tree/v0.2.0), which runs JavaScript in QuickJS-NG compiled to WebAssembly.

For a second benchmark I picked another kind of frequency table. How often does each word appear in ten [Form beats](https://formic.id/beats) pieces? The editor had already split them into 2,994 words, operators included. There were 222 distinct words.

Median milliseconds per job. The STORM links download the Wasm modules.

| Interpreter | Audio | Words |
|:---|---:|---:|
| **[STORM after tuning](https://formic.id/benchmarks/storm-compact.wasm)** | 0.445 | 0.334 |
| JSS 0.2.0 | 0.500 | 0.443 |
| [STORM before tuning](https://formic.id/benchmarks/storm-d08fc95.wasm) | 0.906 | 0.678 |
| [STORM in Nim](https://formic.id/benchmarks/storm-nim-os.wasm) | 142.23 | 51.50 |

STORM took **10.8% less time on audio** and **24.7% less on words** than JSS. It won 115 of 120 paired rounds on audio.

<details>
<summary>What did I time?</summary>

Three Node 24.24.0 processes on Linux, each pinned to logical CPU 10 on a Ryzen 9 7950X3D. Each rotated through the implementations for 10 warmups and 40 measured rounds per job.

With code and inputs loaded, I timed one STORM `advance` or one awaited JSS `sandbox.call` in inline mode, including garbage collection. Each call ran eight jobs, except on the old Nim interpreter, which ran one.

Outside the timer, the runner checked all 222 counts and compared the eight powers with direct Fourier sums to a relative tolerance of `1e-8`.

[Run the benchmarks](https://github.com/pcarrier/forms/tree/c0c466ca7e82291887c935682b603f3c1584ba8e/benchmarks/vms#reproduce)

</details>

## Where did the time go?

The [first tenfold speedup](https://github.com/pcarrier/forms/commit/02c74cf) came while STORM was still written in Nim. It cached name lookups, stopped reversing blocks of code before running them and edited collections in place when it held the only reference. Down to 13.43 ms.

[Then the agents rewrote STORM](/posts/formic/) in WebAssembly's text format, WAT. By the time I asked for a race against JSS, it was down to 0.906 ms.

I'd implemented [faster name lookup](https://github.com/pcarrier/forms/commit/d08fc95). Write `dup` a hundred times and all hundred instructions now point to one copy of the name. That's _interning_. STORM caches the current definition there too. I couldn't measure a consistent win on either benchmark.

Here's what STORM does 6,400 times per keypress. That's 800 samples for each of eight frequencies. I threw in a quieter 440 Hz tone for good measure.

```js
const c = k * b - a + samples[i];
a = b;
b = c;
```

That's the inner loop of the Goertzel algorithm. For each frequency `f`, `a` and `b` start at zero and `k` is `2 cos(2πf / 8000)`. In Form the stack holds `k a b i`, with `i` on top.

```text
[ dup count &lt; ] [
  rot #u8 3 pick #u8 3 pick * swap -
  samples over2 get + swap #u32 1 +
] while drop
```

`rot` turns `k a b i` into `k b i a`. The two `pick`s copy `k` and `b` to the top. Multiply, subtract, add the sample, swap, increment. The old `b` is already in place to become the new `a`.

Each pair of square brackets delimits a vector of instructions. Every iteration, STORM pushed those instructions onto its instruction stream, then took them all back off.

Why not just read the vector?

Now it does. A tail call switches vectors. A nested call first saves the rest of the caller. STORM reconstructs the stream when the program or [debugger](https://formic.id/toy) asks to see it.

## 19 microseconds

With that change, cached string hashes and faster stack operations, STORM beat JSS on words. Audio was still at 0.526 ms against 0.507.

If I've got seven free stack slots and each instruction can push at most one extra value, I can skip the next seven overflow checks. Every instruction STORM handles directly in that loop fits the bill.

That and allocating floating-point results directly in the arithmetic code put STORM ahead. No new opcodes.

## 24 bytes for a float?

Every value had room for the capacity of a vector and the position of its first element. My floats have remarkably little use for either.

Numbers and tags now take 16 bytes apiece. Comparing `i` with 800 returns a pointer to one of two shared booleans.

After 32 fives, the old WAT interpreter had grown to 4,416 KiB. Only 47 KiB survived garbage collection. Wasm memory grows in 64 KiB pages and the VM can't give them back.

STORM now starts with two pages and collects earlier on small heaps. Here's [peak Wasm memory](/assets/storm/memory.txt) in KiB.

| Workload | Before | After |
|:---|---:|---:|
| Load STORK | 1,024 | 128 |
| 32 fives | 4,416 | 1,920 |
| 32 word counts | 4,672 | 1,920 |
| 32 [Life](https://formic.id/life) frames | 6,272 | 4,224 |

With Brotli, the module went from **over 64 KiB to under 8 KiB**. I got [67,915 bytes](https://formic.id/benchmarks/storm-nim.wasm) rebuilding the Nim release and [7,981](https://formic.id/benchmarks/storm-compact.wasm) for the keypad above. Linking the Nim build with `-Os` for the timings brought it to 65,339 bytes.

How much did all that tuning help [the Techno example](https://formic.id/beats#preset=techno)?

The first bar went from [2.747 to 2.744 ms](/assets/storm/compare.txt). I can't tell the difference from noise.
