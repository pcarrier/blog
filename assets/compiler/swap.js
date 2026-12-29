const figure = document.getElementById("swaps");
const canvas = figure.querySelector("canvas");
const context = canvas.getContext("2d");
const { width, height } = canvas;
const buttons = figure.querySelectorAll("[data-tail]");
const play = figure.querySelector("#animate");
const download = figure.querySelector("a");
const output = figure.querySelector("output");

async function load(file) {
  const url = new URL(file, import.meta.url);
  const response = await fetch(url);
  if (!response.ok) throw Error(file);
  const bytes = new Uint8Array(await response.arrayBuffer());
  const { instance } = await WebAssembly.instantiate(bytes, { math: Math });
  const { memory, run } = instance.exports;
  // The first 140 doubles are reserved for Concert's audio signals.
  const start = 140 * 8;
  const length = width * height * 4;
  memory.grow(Math.ceil((start + length - memory.buffer.byteLength) / 65536));
  const image = new ImageData(new Uint8ClampedArray(memory.buffer, start, length), width);
  return {
    url, bytes,
    draw(t) {
      run(width, height, t, 0, height);
      context.putImageData(image, 0, 0);
    },
  };
}

const [original, swapped] = await Promise.all([load("hypnotoad.wasm"), load("swap.wasm")]);
let shader, time = 0.6, previous, frame;

function choose(button) {
  for (const other of buttons) other.setAttribute("aria-pressed", String(other === button));
  shader = button.dataset.tail === "swap" ? swapped : original;
  const { bytes, url } = shader;
  download.href = url;
  download.download = url.pathname.split("/").pop();
  download.textContent = bytes.length + " bytes ↓";
  output.replaceChildren();
  for (let i = bytes.length - 9; i < bytes.length; i++) {
    const byte = document.createElement(original.bytes[i] === swapped.bytes[i] ? "span" : "mark");
    byte.textContent = bytes[i].toString(16).padStart(2, "0");
    output.append(byte);
  }
  shader.draw(time);
}

function tick(now) {
  time += (now - previous) / 1000;
  previous = now;
  shader.draw(time);
  frame = requestAnimationFrame(tick);
}

function pause() {
  cancelAnimationFrame(frame);
  frame = undefined;
  play.textContent = "Play";
}

play.onclick = () => {
  if (frame !== undefined) return pause();
  previous = performance.now();
  frame = requestAnimationFrame(tick);
  play.textContent = "Pause";
};
document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
for (const button of buttons) button.onclick = () => choose(button);
choose(buttons[0]);
figure.hidden = false;
