/**
 * Composes custom stereo 48kHz emotional BGM tracks and muxes them with the
 * 6 rendered 1080x1920 silent .webm promo videos into universal H.264 + AAC .mp4
 * files using Microsoft Edge's native MediaRecorder inside the workspace.
 *
 * Usage:
 *   npm run render:audio
 */
import { spawn } from "child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "fs";
import os from "os";
import path from "path";
import { pathToFileURL } from "url";

const ROOT = process.cwd();
const VIDEOS_DIR = path.join(ROOT, "marketing", "videos");
const TMP_DIR = path.join(ROOT, ".local-data", "audio-mux-tmp");
const SAMPLE_RATE = 48000;

function findEdge() {
  const candidates = [
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  ];
  for (const p of candidates) {
    if (existsSync(p)) return p;
  }
  throw new Error("Microsoft Edge / Chrome binary not found.");
}

// ---------------------------------------------------------------------------
// 1. Polyphonic Stereo 48kHz Music Synthesizer (Warm Felt Piano, Pad & Chime)
// ---------------------------------------------------------------------------
function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function addNote(left, right, opts) {
  const {
    midi,
    start,
    duration,
    velocity = 0.28,
    instrument = "piano",
    pan = 0, // -1 left .. +1 right
  } = opts;

  const freq = midiToFreq(midi);
  const startIdx = Math.max(0, Math.floor(start * SAMPLE_RATE));
  const decayTail = instrument === "pad" ? 1.4 : instrument === "chime" ? 2.2 : 1.6;
  const endIdx = Math.min(
    left.length,
    Math.floor((start + duration + decayTail) * SAMPLE_RATE)
  );
  if (endIdx <= startIdx) return;

  const panL = Math.cos(((pan + 1) * Math.PI) / 4);
  const panR = Math.sin(((pan + 1) * Math.PI) / 4);
  const twoPiF = 2 * Math.PI * freq;

  for (let i = startIdx; i < endIdx; i++) {
    const t = (i - startIdx) / SAMPLE_RATE;
    let env = 0;
    let sample = 0;

    if (instrument === "piano") {
      // Warm felt piano: soft 18ms hammer attack + natural warm exponential decay
      const attack = t < 0.018 ? t / 0.018 : 1;
      const releaseT = Math.max(0, t - duration);
      const decay = Math.exp(-t * 1.15) * Math.exp(-releaseT * 4.2);
      env = attack * decay;
      const h2Decay = Math.exp(-t * 2.4);
      const h3Decay = Math.exp(-t * 4.0);
      sample =
        0.74 * Math.sin(twoPiF * t) +
        0.2 * h2Decay * Math.sin(twoPiF * 2 * t + 0.15) +
        0.06 * h3Decay * Math.sin(twoPiF * 3 * t);
    } else if (instrument === "rhodes") {
      // Velvet electric Rhodes with subtle tine shimmer
      const attack = t < 0.014 ? t / 0.014 : 1;
      const releaseT = Math.max(0, t - duration);
      const decay = Math.exp(-t * 0.9) * Math.exp(-releaseT * 3.8);
      const tremolo = 0.92 + 0.08 * Math.sin(2 * Math.PI * 3.6 * t);
      env = attack * decay * tremolo;
      sample =
        0.78 * Math.sin(twoPiF * t) +
        0.16 * Math.exp(-t * 3.5) * Math.sin(twoPiF * 2 * t) +
        0.06 * Math.exp(-t * 9.0) * Math.sin(twoPiF * 7 * t);
    } else if (instrument === "pad") {
      // Slow detuned stereo warm string/celestial pad
      const attackLen = Math.min(0.85, duration * 0.45);
      const attack = t < attackLen ? Math.sin((t / attackLen) * (Math.PI / 2)) : 1;
      const releaseT = Math.max(0, t - duration);
      const release = Math.exp(-releaseT * 2.1);
      env = attack * release;
      const s1 = Math.sin(twoPiF * t);
      const s2 = Math.sin(twoPiF * 1.0025 * t + 0.7);
      const s3 = Math.sin(twoPiF * 0.9975 * t + 1.9);
      const oct = 0.18 * Math.sin(twoPiF * 2 * t + 0.4);
      sample = 0.34 * (s1 + s2 + s3) + oct;
    } else if (instrument === "harp" || instrument === "chime") {
      // Plucked harp / crystalline reveal bell
      const attack = t < 0.008 ? t / 0.008 : 1;
      const rate = instrument === "chime" ? 1.5 : 2.3;
      env = attack * Math.exp(-t * rate);
      sample =
        0.65 * Math.sin(twoPiF * t) +
        0.24 * Math.exp(-t * 3.2) * Math.sin(twoPiF * 2 * t) +
        0.11 * Math.exp(-t * 5.0) * Math.sin(twoPiF * 3 * t);
    }

    const v = sample * env * velocity;
    left[i] += v * panL;
    right[i] += v * panR;
  }
}

function addChord(left, right, midis, start, duration, velocity, instrument, strum = 0.035) {
  midis.forEach((midi, idx) => {
    const pan = ((idx / Math.max(1, midis.length - 1)) - 0.5) * 0.55;
    addNote(left, right, {
      midi,
      start: start + idx * strum,
      duration,
      velocity,
      instrument,
      pan,
    });
  });
}

function applyStereoReverbAndNormalize(left, right, durationSec) {
  const n = left.length;
  const wetL = new Float32Array(n);
  const wetR = new Float32Array(n);

  // Multi-tap stereo acoustic room reflections
  const tapsL = [
    { ms: 43, gain: 0.22 },
    { ms: 97, gain: 0.17 },
    { ms: 163, gain: 0.13 },
    { ms: 241, gain: 0.09 },
    { ms: 347, gain: 0.06 },
  ];
  const tapsR = [
    { ms: 53, gain: 0.22 },
    { ms: 113, gain: 0.17 },
    { ms: 179, gain: 0.13 },
    { ms: 263, gain: 0.09 },
    { ms: 373, gain: 0.06 },
  ];

  for (const tap of tapsL) {
    const d = Math.floor((tap.ms / 1000) * SAMPLE_RATE);
    for (let i = d; i < n; i++) {
      wetL[i] += (left[i - d] * 0.72 + right[i - d] * 0.28) * tap.gain;
    }
  }
  for (const tap of tapsR) {
    const d = Math.floor((tap.ms / 1000) * SAMPLE_RATE);
    for (let i = d; i < n; i++) {
      wetR[i] += (right[i - d] * 0.72 + left[i - d] * 0.28) * tap.gain;
    }
  }

  // Mix dry + wet + fade-in/out + soft peak limiting
  const fadeInSamples = Math.floor(0.22 * SAMPLE_RATE);
  const fadeOutSamples = Math.floor(0.65 * SAMPLE_RATE);
  const totalSamples = Math.floor(durationSec * SAMPLE_RATE);
  let peak = 0;

  for (let i = 0; i < totalSamples; i++) {
    let l = left[i] * 0.85 + wetL[i] * 0.45;
    let r = right[i] * 0.85 + wetR[i] * 0.45;

    if (i < fadeInSamples) {
      const f = i / fadeInSamples;
      l *= f;
      r *= f;
    }
    if (i > totalSamples - fadeOutSamples) {
      const f = Math.max(0, (totalSamples - i) / fadeOutSamples);
      l *= f;
      r *= f;
    }
    left[i] = l;
    right[i] = r;
    peak = Math.max(peak, Math.abs(l), Math.abs(r));
  }

  const targetPeak = 0.78;
  const gain = peak > 0.001 ? targetPeak / peak : 1;

  // Encode 16-bit PCM stereo WAV
  const dataBytes = totalSamples * 4;
  const wav = Buffer.alloc(44 + dataBytes);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(36 + dataBytes, 4);
  wav.write("WAVE", 8);
  wav.write("fmt ", 12);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20); // PCM
  wav.writeUInt16LE(2, 22); // Stereo
  wav.writeUInt32LE(SAMPLE_RATE, 24);
  wav.writeUInt32LE(SAMPLE_RATE * 4, 28);
  wav.writeUInt16LE(4, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(dataBytes, 40);

  let sumSq = 0;
  for (let i = 0; i < totalSamples; i++) {
    const sl = Math.tanh(left[i] * gain);
    const sr = Math.tanh(right[i] * gain);
    sumSq += sl * sl + sr * sr;
    wav.writeInt16LE(Math.round(sl * 32767), 44 + i * 4);
    wav.writeInt16LE(Math.round(sr * 32767), 44 + i * 4 + 2);
  }

  const rms = Math.sqrt(sumSq / (totalSamples * 2));
  return { wav, rms };
}

function composeTrackWav(trackId, durationSec) {
  const totalSamples = Math.floor(durationSec * SAMPLE_RATE);
  const left = new Float32Array(totalSamples);
  const right = new Float32Array(totalSamples);

  if (trackId === "pawbridge-day1-before-after-slider") {
    // Warm nostalgic F Major felt piano (Fmaj7 -> Dm9 -> Bbmaj7 -> Fmaj7) + 2.5s reveal chime
    addChord(left, right, [53, 60, 64, 69], 0.1, 2.3, 0.24, "piano", 0.06);
    addNote(left, right, { midi: 72, start: 1.1, duration: 1.1, velocity: 0.18, instrument: "piano", pan: 0.25 });

    // Golden-hour swell right at 2.5s reveal
    addChord(left, right, [50, 57, 64, 69, 72], 2.5, 2.6, 0.27, "piano", 0.05);
    addChord(left, right, [50, 57, 65], 2.5, 2.8, 0.11, "pad", 0.02);
    addNote(left, right, { midi: 81, start: 2.65, duration: 1.5, velocity: 0.13, instrument: "chime", pan: -0.3 });

    addChord(left, right, [46, 58, 62, 69], 5.1, 2.3, 0.25, "piano", 0.05);
    addNote(left, right, { midi: 74, start: 5.9, duration: 1.3, velocity: 0.2, instrument: "piano", pan: 0.2 });

    addChord(left, right, [53, 60, 64, 69, 72], 7.4, 2.5, 0.26, "piano", 0.06);
    addChord(left, right, [53, 60, 69], 7.4, 2.4, 0.12, "pad", 0.02);
  } else if (trackId === "pawbridge-day2-letter-scroll") {
    // Tender C Major letter scroll (Cmaj7 -> Am9 -> Fmaj7 -> G6 -> Cmaj9)
    addChord(left, right, [48, 55, 60, 64, 67], 0.1, 2.6, 0.22, "piano", 0.06);
    addChord(left, right, [48, 60, 67], 0.1, 3.0, 0.1, "pad", 0.02);

    // Highlighted stolen-socks emotional peak (2.5s - 7.5s)
    addChord(left, right, [45, 57, 60, 64, 71], 2.6, 2.8, 0.25, "piano", 0.05);
    addNote(left, right, { midi: 76, start: 3.5, duration: 1.6, velocity: 0.18, instrument: "piano", pan: 0.3 });
    addNote(left, right, { midi: 74, start: 4.5, duration: 1.4, velocity: 0.16, instrument: "piano", pan: 0.15 });

    addChord(left, right, [41, 53, 60, 64, 69], 5.5, 3.0, 0.26, "piano", 0.06);
    addChord(left, right, [53, 60, 69], 5.5, 3.4, 0.13, "pad", 0.02);
    addNote(left, right, { midi: 72, start: 6.8, duration: 1.5, velocity: 0.18, instrument: "piano", pan: -0.2 });

    addChord(left, right, [43, 55, 59, 64, 67], 8.6, 2.6, 0.24, "piano", 0.06);
    addNote(left, right, { midi: 71, start: 9.8, duration: 1.3, velocity: 0.17, instrument: "piano", pan: 0.2 });

    addChord(left, right, [48, 55, 60, 64, 74], 11.2, 2.7, 0.25, "piano", 0.07);
    addChord(left, right, [48, 60, 67], 11.2, 2.6, 0.12, "pad", 0.02);
  } else if (trackId === "pawbridge-day3-four-worlds-poll") {
    // Uplifting sunlit harp arpeggios synced to 1.4s intro + 1.9s world transitions
    const barChords = [
      { start: 0.05, notes: [53, 60, 65, 69, 72] }, // F (intro flash)
      { start: 1.4, notes: [53, 60, 64, 69, 72, 76] }, // World 1
      { start: 3.3, notes: [55, 62, 67, 71, 74, 79] }, // World 2
      { start: 5.2, notes: [57, 64, 67, 72, 76, 81] }, // World 3
      { start: 7.1, notes: [53, 60, 64, 69, 72, 77] }, // World 4
    ];
    for (const bar of barChords) {
      bar.notes.forEach((m, idx) => {
        addNote(left, right, {
          midi: m,
          start: bar.start + idx * 0.22,
          duration: 1.4,
          velocity: 0.22,
          instrument: "harp",
          pan: (idx % 2 === 0 ? -1 : 1) * 0.35,
        });
      });
      addChord(left, right, bar.notes.slice(0, 3), bar.start, 1.8, 0.11, "pad", 0.02);
    }
  } else if (trackId === "auradeck-day1-before-after-slider") {
    // Midnight D minor Rhodes + velvet obsidian pad + 2.5s gold bell
    addChord(left, right, [50, 57, 60, 64, 69], 0.1, 2.3, 0.22, "rhodes", 0.05);
    addChord(left, right, [38, 50, 57], 0.1, 3.0, 0.12, "pad", 0.02);

    // 2.5s gold-foil reveal chime
    addChord(left, right, [46, 57, 62, 65, 69], 2.5, 2.6, 0.25, "rhodes", 0.05);
    addNote(left, right, { midi: 81, start: 2.55, duration: 2.0, velocity: 0.15, instrument: "chime", pan: 0.3 });
    addNote(left, right, { midi: 86, start: 2.9, duration: 1.8, velocity: 0.12, instrument: "chime", pan: -0.3 });

    addChord(left, right, [43, 55, 58, 62, 69], 5.1, 2.3, 0.24, "rhodes", 0.05);
    addChord(left, right, [45, 57, 62, 64, 69], 7.4, 2.5, 0.25, "rhodes", 0.06);
    addChord(left, right, [38, 50, 62], 7.4, 2.4, 0.12, "pad", 0.02);
  } else if (trackId === "auradeck-day2-mirror-scroll") {
    // Contemplative nocturnal E minor Rhodes + celestial pad
    addChord(left, right, [40, 52, 59], 0.0, 4.0, 0.13, "pad", 0.02);
    addChord(left, right, [52, 59, 62, 66, 71], 0.15, 2.7, 0.22, "rhodes", 0.06);

    // THE MIRROR highlight
    addChord(left, right, [48, 55, 59, 64, 71], 2.9, 3.1, 0.24, "rhodes", 0.05);
    addNote(left, right, { midi: 79, start: 4.1, duration: 1.8, velocity: 0.14, instrument: "chime", pan: 0.25 });

    addChord(left, right, [45, 57, 60, 64, 71], 6.1, 3.0, 0.24, "rhodes", 0.06);
    addChord(left, right, [45, 57, 64], 6.1, 3.4, 0.13, "pad", 0.02);

    addChord(left, right, [47, 54, 59, 64, 69], 9.2, 2.5, 0.22, "rhodes", 0.05);
    addChord(left, right, [40, 52, 59, 66, 71], 11.6, 2.3, 0.24, "rhodes", 0.07);
  } else {
    // auradeck-day3-screenshot-draw: calm intro -> rhythmic 0.16s mystical harp shuffle (2.0-7.0s) -> resonant 7.0s end chord
    addChord(left, right, [50, 57, 64, 69], 0.05, 1.9, 0.18, "pad", 0.03);
    addNote(left, right, { midi: 74, start: 0.3, duration: 1.4, velocity: 0.18, instrument: "chime", pan: 0 });

    const scale = [62, 64, 65, 69, 72, 74, 76, 77, 81];
    let step = 0;
    for (let t = 2.0; t < 6.95; t += 0.16) {
      const m = scale[(step * 2) % scale.length];
      addNote(left, right, {
        midi: m,
        start: t,
        duration: 0.45,
        velocity: 0.19,
        instrument: "harp",
        pan: (step % 2 === 0 ? -1 : 1) * 0.35,
      });
      step += 1;
    }

    // 7.0s end-card resolution chord
    addChord(left, right, [50, 57, 64, 69, 74, 81], 7.0, 2.0, 0.26, "chime", 0.04);
    addChord(left, right, [38, 50, 57], 7.0, 2.0, 0.13, "pad", 0.02);
  }

  return applyStereoReverbAndNormalize(left, right, durationSec);
}

// ---------------------------------------------------------------------------
// 2. Edge Native MediaRecorder MP4 (H.264 + AAC) Muxer
// ---------------------------------------------------------------------------
async function muxWithEdge(edgePath, spec) {
  const { id, durationSec, webmPath, wavBuf, outMp4Path } = spec;
  mkdirSync(TMP_DIR, { recursive: true });

  const webmB64 = readFileSync(webmPath).toString("base64");
  const wavB64 = wavBuf.toString("base64");
  const htmlPath = path.join(TMP_DIR, `${id}.html`);

  const html = `<!doctype html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;background:#000">
<script>
(async () => {
  try {
    const webmBlob = await (await fetch("data:video/webm;base64,${webmB64}")).blob();
    const videoUrl = URL.createObjectURL(webmBlob);

    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.src = videoUrl;
    await new Promise((res, rej) => {
      video.oncanplay = res;
      video.onerror = () => rej(new Error("Video decode error"));
    });

    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1920;
    canvas.style.cssText = "width:1px;height:1px;opacity:0";
    document.body.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, 1080, 1920);
    console.error("MP4STAGE:video_ready");

    const wavAb = await (await fetch("data:audio/wav;base64,${wavB64}")).arrayBuffer();
    const ac = new AudioContext({ sampleRate: ${SAMPLE_RATE} });
    await ac.resume();
    const audioBuf = await ac.decodeAudioData(wavAb);
    console.error("MP4STAGE:audio_decoded:" + audioBuf.duration.toFixed(2));
    const audioSrc = ac.createBufferSource();
    audioSrc.buffer = audioBuf;
    const audioDest = ac.createMediaStreamDestination();
    audioSrc.connect(audioDest);

    const videoStream = canvas.captureStream(30);
    const mixed = new MediaStream([
      ...videoStream.getVideoTracks(),
      ...audioDest.stream.getAudioTracks(),
    ]);

    const mimeCandidates = [
      "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
      "video/mp4;codecs=avc1,mp4a.40.2",
      "video/mp4",
    ];
    const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || "";
    if (!mimeType) throw new Error("MP4 MediaRecorder codec unsupported");

    const chunks = [];
    const rec = new MediaRecorder(mixed, {
      mimeType,
      videoBitsPerSecond: 4200000,
      audioBitsPerSecond: 192000,
    });
    rec.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    const donePromise = new Promise((resolve) => {
      rec.onstop = resolve;
    });

    let running = true;
    const drawTimer = setInterval(() => {
      if (running) ctx.drawImage(video, 0, 0, 1080, 1920);
    }, 16);

    rec.start(250);
    audioSrc.start(0);
    await video.play();
    console.error("MP4STAGE:playing");

    await new Promise((resolve) => {
      video.onended = resolve;
      setTimeout(resolve, ${Math.round((durationSec + 0.35) * 1000)});
    });

    running = false;
    clearInterval(drawTimer);
    ctx.drawImage(video, 0, 0, 1080, 1920);
    try { audioSrc.stop(); } catch {}
    console.error("MP4STAGE:stopping_rec");
    rec.stop();
    await donePromise;
    console.error("MP4STAGE:rec_stopped");

    const finalBlob = new Blob(chunks, { type: mimeType });
    const ab = await finalBlob.arrayBuffer();
    const outU8 = new Uint8Array(ab);

    // Convert to Base64 in safe 3072-byte multiples
    let outB64 = "";
    const step = 3072 * 10;
    for (let i = 0; i < outU8.length; i += step) {
      const slice = outU8.subarray(i, Math.min(i + step, outU8.length));
      let bin = "";
      for (let j = 0; j < slice.length; j++) bin += String.fromCharCode(slice[j]);
      outB64 += btoa(bin);
    }

    const chunkLen = 6000;
    const totalChunks = Math.ceil(outB64.length / chunkLen);
    for (let c = 0; c < totalChunks; c++) {
      const part = outB64.slice(c * chunkLen, (c + 1) * chunkLen);
      console.error("MP4CHUNK:" + c + ":" + part);
    }
    console.error("MP4DONE:" + outU8.length + ":" + totalChunks);
  } catch (err) {
    console.error("MP4FAIL:" + (err && err.message ? err.message : String(err)));
  }
})();
</script>
</body>
</html>`;

  writeFileSync(htmlPath, html, "utf8");

  return new Promise((resolve, reject) => {
    const fileUrl = pathToFileURL(htmlPath).href;
    const profileDir = path.join(os.tmpdir(), `echo-edge-${id}-${Date.now()}`);
    mkdirSync(profileDir, { recursive: true });
    const cleanupProfile = () => {
      try {
        rmSync(profileDir, { recursive: true, force: true });
      } catch {
        // ignore transient Windows file locks on Edge profile
      }
    };
    const proc = spawn(
      edgePath,
      [
        "--headless=new",
        "--no-sandbox",
        "--disable-gpu",
        "--disable-extensions",
        "--no-first-run",
        `--user-data-dir=${profileDir}`,
        "--autoplay-policy=no-user-gesture-required",
        "--allow-file-access-from-files",
        "--enable-logging=stderr",
        fileUrl,
      ],
      { stdio: ["ignore", "ignore", "pipe"] }
    );

    const chunkMap = new Map();
    let expectedBytes = -1;
    let expectedChunks = -1;
    let tail = "";
    let settled = false;

    const finishTimeout = setTimeout(() => {
      if (!settled) {
        settled = true;
        proc.kill();
        reject(new Error(`Timed out muxing ${id}`));
      }
    }, Math.round((durationSec + 60) * 1000));

    const tryFinalize = () => {
      if (settled || expectedChunks < 0 || chunkMap.size < expectedChunks) return;
      settled = true;
      clearTimeout(finishTimeout);

      const parts = [];
      for (let i = 0; i < expectedChunks; i++) {
        const part = chunkMap.get(i);
        if (part === undefined) {
          proc.kill();
          reject(new Error(`Missing MP4 chunk ${i} for ${id}`));
          return;
        }
        parts.push(part);
      }

      const buf = Buffer.from(parts.join(""), "base64");
      if (buf.length !== expectedBytes) {
        proc.kill();
        reject(
          new Error(
            `Byte length mismatch for ${id}: got ${buf.length}, expected ${expectedBytes}`
          )
        );
        return;
      }

      writeFileSync(outMp4Path, buf);
      proc.kill();
      cleanupProfile();
      resolve(buf);
    };

    const handleLine = (line) => {
      if (line.includes("MP4STAGE:")) {
        const m = line.match(/MP4STAGE:[^\s"]+/)?.[0];
        if (m) console.log(`  [${id}] ${m}`);
      }
      const failMatch = line.match(/MP4FAIL:(.*)$/);
      if (failMatch && !settled) {
        settled = true;
        clearTimeout(finishTimeout);
        proc.kill();
        reject(new Error(`Edge mux error for ${id}: ${failMatch[1]}`));
        return;
      }

      const chunkMatch = line.match(/MP4CHUNK:(\d+):([A-Za-z0-9+/=]+)/);
      if (chunkMatch) {
        chunkMap.set(Number(chunkMatch[1]), chunkMatch[2]);
        tryFinalize();
        return;
      }

      const doneMatch = line.match(/MP4DONE:(\d+):(\d+)/);
      if (doneMatch) {
        expectedBytes = Number(doneMatch[1]);
        expectedChunks = Number(doneMatch[2]);
        tryFinalize();
      }
    };

    proc.stderr.on("data", (d) => {
      tail += d.toString();
      const lines = tail.split(/\r?\n/);
      tail = lines.pop() || "";
      for (const line of lines) handleLine(line);
    });

    proc.on("close", () => {
      if (tail) handleLine(tail);
      cleanupProfile();
      if (!settled) {
        settled = true;
        clearTimeout(finishTimeout);
        reject(new Error(`Edge closed unexpectedly for ${id} (${chunkMap.size}/${expectedChunks} chunks)`));
      }
    });
  });
}

function verifyMp4Atoms(mp4Buf, name) {
  const hasFtyp = mp4Buf.includes("ftyp");
  const hasMoov = mp4Buf.includes("moov");
  const hasAvc1 = mp4Buf.includes("avc1");
  const hasMp4a = mp4Buf.includes("mp4a");
  if (!hasFtyp || !hasMoov || !hasAvc1 || !hasMp4a) {
    throw new Error(
      `Invalid MP4 tracks for ${name}: ftyp=${hasFtyp} moov=${hasMoov} avc1=${hasAvc1} mp4a=${hasMp4a}`
    );
  }
}

async function main() {
  const edgePath = findEdge();
  console.log("Using Edge MP4 encoder:", edgePath);

  const onlyBrand = (process.env.ONLY_BRAND || "").trim().toLowerCase();
  const specs = [
    { id: "pawbridge-day1-before-after-slider", durationSec: 10.0 },
    { id: "pawbridge-day2-letter-scroll", durationSec: 14.0 },
    { id: "pawbridge-day3-four-worlds-poll", durationSec: 9.0 },
    { id: "auradeck-day1-before-after-slider", durationSec: 10.0 },
    { id: "auradeck-day2-mirror-scroll", durationSec: 14.0 },
    { id: "auradeck-day3-screenshot-draw", durationSec: 9.0 },
  ].filter((s) => !onlyBrand || s.id.startsWith(onlyBrand));

  try {
    const force = process.env.FORCE_AUDIO === "1";
    for (const s of specs) {
      const webmPath = path.join(VIDEOS_DIR, `${s.id}.webm`);
      const outMp4Path = path.join(VIDEOS_DIR, `${s.id}.mp4`);
      if (!existsSync(webmPath)) {
        throw new Error(`Missing source .webm video: ${webmPath}. Run npm run render:promos first.`);
      }

      if (!force && existsSync(outMp4Path)) {
        try {
          const existingBuf = readFileSync(outMp4Path);
          verifyMp4Atoms(existingBuf, `${s.id}.mp4`);
          console.log(`Verified existing ${s.id}.mp4 (${(existingBuf.length / (1024 * 1024)).toFixed(2)} MB, H.264+AAC)`);
          continue;
        } catch {
          // re-mux if invalid
        }
      }

      const { wav, rms } = composeTrackWav(s.id, s.durationSec);
      if (rms < 0.02) {
        throw new Error(`Synthesized audio RMS too quiet (${rms}) for ${s.id}`);
      }

      console.log(`Muxing ${s.id}.mp4 (BGM RMS=${rms.toFixed(3)}, ${s.durationSec}s)...`);
      const mp4Buf = await muxWithEdge(edgePath, {
        ...s,
        webmPath,
        wavBuf: wav,
        outMp4Path,
      });
      verifyMp4Atoms(mp4Buf, `${s.id}.mp4`);
      console.log(`Saved ${outMp4Path} (${(mp4Buf.length / (1024 * 1024)).toFixed(2)} MB, H.264+AAC verified)`);
    }
  } finally {
    try {
      rmSync(TMP_DIR, { recursive: true, force: true });
    } catch {
      // ignore transient Windows file locks
    }
  }

  console.log("All 6 audible H.264 + AAC .mp4 videos generated cleanly!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
