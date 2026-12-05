/**
 * In-browser video compression (client only). Re-encodes a film to H.264 + AAC
 * MP4 — the format every phone, tablet, TV and computer plays — at the highest
 * resolution and bitrate that still fits the target size. Uses the computer's
 * hardware encoder via WebCodecs (Mediabunny). The original file on disk is only
 * read, never changed.
 */

export interface VideoInfo {
  seconds: number;
  width: number;
  height: number;
  /** Average bitrate of the whole file, bits per second. */
  bitrate: number;
}

export type Codec = 'avc' | 'hevc';

export interface CompressionPlan {
  codec: Codec;
  width: number;
  height: number;
  videoBitrate: number;
  audioBitrate: number;
  /** Expected output size in bytes. */
  bytes: number;
  /** Plain-language quality estimate for the admin. */
  quality: "Same as original" | "Excellent" | "Very good" | "Good" | "Fair" | "Low";
}

const AUDIO_BITRATE = 128_000;
/**
 * Bits per pixel per frame for film content. At or above "clean" the picture
 * looks clean at normal viewing distance; H.265 needs ~40% fewer bits than H.264.
 */
const CLEAN_BPP: Record<Codec, number> = { avc: 0.045, hevc: 0.028 };
/** Output widths tried, biggest first (1920 = 1080p class, 1280 = 720p class). */
const WIDTHS = [3840, 2560, 1920, 1600, 1280, 1024, 854, 640];

const even = (n: number) => Math.max(2, Math.round(n / 2) * 2);

export async function readVideoInfo(file: File): Promise<VideoInfo> {
  const { Input, BlobSource, ALL_FORMATS } = await import("mediabunny");
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
  try {
    const track = await input.getPrimaryVideoTrack();
    if (!track) throw new Error("This file has no video track.");
    const seconds = await input.computeDuration();
    return { seconds, width: track.displayWidth, height: track.displayHeight, bitrate: seconds ? (file.size * 8) / seconds : 0 };
  } finally {
    input.dispose?.();
  }
}

/** Picks the best resolution + bitrate that fits `targetBytes`, never upscaling. */
export function planCompression(info: VideoInfo, targetBytes: number, codec: Codec = "avc", fps = 24): CompressionPlan {
  const clean = CLEAN_BPP[codec];
  const budget = (targetBytes * 8 * 0.96) / info.seconds; // 4% headroom for the MP4 container
  const audioBitrate = Math.round(Math.min(AUDIO_BITRATE, Math.max(64_000, budget * 0.12)));
  const videoBitrate = Math.round(Math.max(150_000, budget - audioBitrate));
  const aspect = info.width / info.height;
  const bpp = (w: number) => videoBitrate / (w * (w / aspect) * fps);

  // Largest width (≤ original) where the bitrate still gives a clean picture.
  const widths = [info.width, ...WIDTHS.filter((w) => w < info.width)];
  const chosen = widths.find((w) => bpp(w) >= clean) ?? widths[widths.length - 1];
  const width = even(chosen);
  const height = even(chosen / aspect);

  // Quality = the worse of "how clean are the pixels" and "how much smaller is the picture".
  const LEVELS = ["Low", "Fair", "Good", "Very good", "Excellent", "Same as original"] as const;
  const r = bpp(width) / clean;
  const byBits = r >= 1.4 ? 4 : r >= 1 ? 3 : r >= 0.75 ? 2 : r >= 0.5 ? 1 : 0;
  const scale = width / info.width;
  const bySize = scale >= 0.98 ? 5 : scale >= 0.8 ? 4 : scale >= 0.62 ? 3 : scale >= 0.45 ? 2 : scale >= 0.33 ? 1 : 0;
  const quality: CompressionPlan["quality"] =
    scale >= 0.98 && videoBitrate >= info.bitrate * 0.9 ? "Same as original" : LEVELS[Math.min(byBits, bySize, 4)];

  return { codec, width, height, videoBitrate, audioBitrate, bytes: Math.round(((videoBitrate + audioBitrate) * info.seconds) / 8 / 0.96), quality };
}

export async function compressVideo(
  file: File,
  plan: CompressionPlan,
  opts: { onProgress?: (fraction: number) => void; signal?: AbortSignal } = {},
): Promise<File> {
  const mb = await import("mediabunny");
  const { Input, Output, Conversion, BlobSource, BufferTarget, Mp4OutputFormat, ALL_FORMATS, Quality, canEncodeVideo, canEncodeAudio } = mb;

  if (typeof VideoEncoder === "undefined") {
    throw new Error("This browser can't compress video. Use Chrome or Edge on a computer.");
  }
  if (!(await canEncodeVideo(plan.codec, { width: plan.width, height: plan.height, bitrate: plan.videoBitrate }))) {
    throw new Error(plan.codec === "hevc" ? "This computer can't encode H.265 in the browser — choose H.264 instead." : "This computer can't encode H.264 video in the browser. Try Chrome or Edge.");
  }
  if (!(await canEncodeAudio("aac", { bitrate: plan.audioBitrate }))) {
    throw new Error("This browser can't encode AAC audio. Use Chrome or Edge on Windows or Mac.");
  }

  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target: new BufferTarget() });
  const conversion = await Conversion.init({
    input,
    output,
    tracks: "primary",
    video: { codec: plan.codec, width: plan.width, height: plan.height, fit: "contain", quality: new Quality(plan.videoBitrate), keyFrameInterval: 4 },
    audio: { codec: "aac", quality: new Quality(plan.audioBitrate), numberOfChannels: 2 },
    showWarnings: false,
  });
  if (!conversion.isValid) {
    const why = conversion.discardedTracks.map((d) => `${d.track.type}: ${d.reason}`).join(", ");
    throw new Error(`This file can't be converted in the browser (${why || "unsupported format"}).`);
  }

  const abort = () => void conversion.cancel();
  opts.signal?.addEventListener("abort", abort);
  conversion.onProgress = (p) => opts.onProgress?.(p);
  try {
    await conversion.execute();
  } finally {
    opts.signal?.removeEventListener("abort", abort);
    input.dispose?.();
  }

  const buffer = (output.target as InstanceType<typeof BufferTarget>).buffer;
  if (!buffer) throw new Error("Compression produced no output.");
  const name = file.name.replace(/\.[^.]+$/, "") + `.${plan.height}p.mp4`;
  return new File([buffer], name, { type: "video/mp4" });
}

export const formatBytes = (bytes: number) =>
  bytes >= 1024 ** 3 ? `${(bytes / 1024 ** 3).toFixed(2)} GB` : `${Math.max(1, Math.round(bytes / 1024 ** 2))} MB`;

export const formatBitrate = (bps: number) => (bps >= 1_000_000 ? `${(bps / 1_000_000).toFixed(1)} Mbps` : `${Math.round(bps / 1000)} kbps`);
