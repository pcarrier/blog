import createVM from "./runtime.js";

const frequencies = [697, 770, 852, 941, 1209, 1336, 1477, 1633];
const keys = "123A456B789C*0#D";
const omega = hz => 2 * Math.PI * hz / 8000;
const vector = values => "[ " + values.map(x => "#f64 " + x).join(" ") + " ]";

// Key 5 is the benchmark input, including the quieter 440 Hz tone.
function samples(key) {
  const index = keys.indexOf(key);
  const low = omega(frequencies[Math.floor(index / 4)]);
  const high = omega(frequencies[4 + index % 4]);
  return Array.from({ length: 800 }, (_, i) =>
    Math.round(13000 * Math.sin(low * i) + 10000 * Math.sin(high * i)
      + 2000 * Math.cos(omega(440) * i)));
}

async function load(file) {
  const response = await fetch(new URL(file, import.meta.url));
  if (!response.ok) throw Error(file);
  return file.endsWith(".wasm") ? response.arrayBuffer() : response.text();
}

async function analyzer() {
  const [wasm, stork, program] = await Promise.all(
    ["storm.wasm", "stork.stor", "tones.stor"].map(load)
  );
  const vm = await createVM(wasm);
  function run(code) {
    vm.recv(0, 0, code);
    vm.advance(0, -1);
    if (vm.error()) throw Error(vm.error());
  }
  run(stork);
  const coefficients = frequencies.map(hz => 2 * Math.cos(omega(hz)));
  run(`{ coefficients ${vector(coefficients)} count #u32 800 bands #u32 8
    measure ( ${program} ) } enter`);
  return data => {
    run(`clear-data { samples ${vector(data)} } enter measure leave`);
    const stack = JSON.parse(vm.displayVM(0))[6];
    return stack[1].slice(1).map(item => Number(item[1]));
  };
}

let audio;
function play(data) {
  audio ??= new AudioContext();
  if (audio.state === "suspended") audio.resume();
  const source = audio.createBufferSource();
  const buffer = audio.createBuffer(1, data.length, 8000);
  buffer.copyToChannel(Float32Array.from(data, x => x / 65536), 0);
  source.buffer = buffer;
  source.connect(audio.destination);
  source.start();
}

const phone = document.querySelector("#phone");
const buttons = Array.from(keys, key => {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = key;
  button.setAttribute("aria-label", "Play " + key);
  return button;
});
const rows = frequencies.map(hz => {
  const row = document.createElement("div");
  row.innerHTML = `<span>${hz} Hz</span><i></i><span></span>`;
  return row;
});

const measure = await analyzer();
function show(key, sound) {
  const data = samples(key);
  const powers = measure(data);
  const peak = Math.max(...powers);
  const low = powers.indexOf(Math.max(...powers.slice(0, 4)));
  const high = powers.indexOf(Math.max(...powers.slice(4)), 4);
  const detected = keys[4 * low + high - 4];
  for (const button of buttons) {
    button.setAttribute("aria-pressed", String(button.textContent === key));
  }
  rows.forEach((row, i) => {
    const db = 10 * Math.log10(powers[i] / peak);
    row.classList.toggle("peak", i === low || i === high);
    row.querySelector("i").style.setProperty("--level", Math.max(0, 1 + db / 60));
    row.lastElementChild.textContent = Math.round(db) + " dB";
  });
  phone.querySelector("output").textContent =
    `STORM heard ${detected} · ${frequencies[low]} Hz + ${frequencies[high]} Hz`;
  if (sound && window.AudioContext) play(data);
}
for (const button of buttons) button.onclick = () => show(button.textContent, true);
phone.querySelector(".keys").append(...buttons);
phone.querySelector(".powers").append(...rows);
show("5", false);
phone.hidden = false;
