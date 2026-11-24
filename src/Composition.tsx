import {
  AbsoluteFill,
  Audio,
  CalculateMetadataFunction,
  Composition,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/NotoSansBengali";

const { fontFamily } = loadFont("normal", {
  weights: ["400", "700"],
  subsets: ["bengali", "latin"],
});

const FPS = 30;

type Props = { durations: number[] };
type Bar = { label: string; value: number; max: number; unit: string };
type Item = { text: string; source?: string; bars?: Bar[] };
type SceneData = {
  audio: string;
  images: string[];
  title: string;
  subtitle: string;
  accent: string;
  items: Item[];
};

const SCENES: SceneData[] = [
  {
    audio: "scene1_intro.mp3",
    images: ["city-aerial.png", "dhaka-circle.png", "flag.png"],
    title: "বাংলাদেশ: আজকের চিত্র",
    subtitle: "নভেম্বর ২০২৬",
    accent: "#F2B84B",
    items: [
      { text: "নির্বাচনের পর নতুন সরকার" },
      { text: "অর্থনীতিতে চাপ" },
      { text: "মানুষের অনেক প্রত্যাশা" },
    ],
  },
  {
    audio: "scene2_politics.mp3",
    images: ["parliament.png", "voting.png", "election-meeting.png"],
    title: "রাজনীতি: নির্বাচনের পর",
    subtitle: "১২ ফেব্রুয়ারি ২০২৬-এর নির্বাচন ও তার পরের চিত্র",
    accent: "#5BC0BE",
    items: [
      {
        text: "বিএনপি ২০৯ আসনে জয়ী, জামায়াত ৬৮; ভোটের হার ৫৯.৪৪%",
        source: "Business Today",
        bars: [
          { label: "বিএনপি (আসন)", value: 209, max: 297, unit: "" },
          { label: "জামায়াত (আসন)", value: 68, max: 297, unit: "" },
        ],
      },
      {
        text: "আওয়ামী লীগ অংশ নিতে পারেনি; নির্বাচন নিয়ে দুই ধরনের মত আছে",
        source: "Crisis Group; RSIS",
      },
      {
        text: "বিরোধী জোট (জামায়াত, এনসিপি) জুলাই সনদ বাস্তবায়নের দাবিতে সক্রিয়",
        source: "The Daily Star",
      },
      {
        text: "সরকার সংবিধান সংশোধনের পথে; বিরোধীরা চায় আরও গভীর সংস্কার",
        source: "bdnews24",
      },
    ],
  },
  {
    audio: "scene3_citizens.mp3",
    images: ["market.png", "gas-stove.png", "meter.png"],
    title: "সাধারণ মানুষের কণ্ঠ",
    subtitle: "অভিযোগ ও প্রত্যাশা",
    accent: "#FF7B7B",
    items: [
      {
        text: "প্রধানমন্ত্রীর কাজে সন্তুষ্ট বেশি, কিন্তু দেশ সঠিক পথে চলছে বলেছেন অর্ধেকেরও কম",
        source: "Doppler জরিপ (TBS)",
        bars: [
          { label: "প্রধানমন্ত্রীর কাজে সন্তুষ্ট", value: 66.3, max: 100, unit: "%" },
          { label: "দেশ সঠিক পথে চলছে", value: 48.6, max: 100, unit: "%" },
        ],
      },
      {
        text: "সবচেয়ে বড় দুশ্চিন্তা: বিদ্যুৎ-জ্বালানি ও নিত্যপণ্যের দাম",
        source: "Doppler জরিপ (TBS)",
        bars: [
          { label: "বিদ্যুৎ-জ্বালানি", value: 59.5, max: 100, unit: "%" },
          { label: "নিত্যপণ্যের দাম", value: 59.1, max: 100, unit: "%" },
        ],
      },
      {
        text: "গ্যাস না পেয়েও বিল; আগস্টের বিল মওকুফের দাবি নাগরিকদের",
        source: "Dhaka Tribune; Observer",
      },
      {
        text: "বিদ্যুতের গড় দাম বেড়েছে; বিল নিয়ে অভিযোগ, কিছু ক্ষেত্রে পরীক্ষায় বিল মিলেছে",
        source: "bdnews24",
        bars: [{ label: "গড় দাম বৃদ্ধি (জুন)", value: 16.68, max: 100, unit: "%" }],
      },
      {
        text: "এলপিজি সিলিন্ডারে সরকারি দামের চেয়ে ৪০০–৫০০ টাকা বেশি",
        source: "bdnews24",
      },
      {
        text: "চাঁদাবাজি বেড়েছে বলে মনে করেন",
        source: "TIB জরিপ (ISAS)",
        bars: [{ label: "উত্তরদাতা", value: 41, max: 100, unit: "%" }],
      },
      {
        text: "মজুরি বৃদ্ধি মূল্যস্ফীতির সামান্য নিচে (এপ্রিল ২০২৬)",
        source: "CPD",
        bars: [
          { label: "মজুরি বৃদ্ধি", value: 8.1, max: 10, unit: "%" },
          { label: "মূল্যস্ফীতি", value: 8.59, max: 10, unit: "%" },
        ],
      },
    ],
  },
  {
    audio: "scene4_economy.mp3",
    images: ["garment.png", "port.png", "money.png"],
    title: "অর্থনীতি: মিশ্র চিত্র",
    subtitle: "প্রবৃদ্ধি, মূল্যস্ফীতি ও ঝুঁকি",
    accent: "#7BD389",
    items: [
      {
        text: "প্রবৃদ্ধি ও সরকারের লক্ষ্যের ব্যবধান",
        source: "বিশ্বব্যাংক; The Daily Star",
        bars: [
          { label: "প্রবৃদ্ধি ২০২৫–২৬", value: 3.4, max: 10, unit: "%" },
          { label: "সরকারের লক্ষ্য", value: 6.5, max: 10, unit: "%" },
        ],
      },
      {
        text: "মূল্যস্ফীতি (জুন ২০২৬)",
        source: "CPD",
        bars: [{ label: "মূল্যস্ফীতি", value: 8.68, max: 10, unit: "%" }],
      },
      {
        text: "ব্যাংকে খেলাপি ঋণ (জুন ২০২৬)",
        source: "বিশ্বব্যাংক",
        bars: [{ label: "খেলাপি ঋণ", value: 33.2, max: 100, unit: "%" }],
      },
      {
        text: "রিজার্ভ কমেছে",
        source: "The Daily Star",
        bars: [
          { label: "২০২১ সালের শেষে", value: 46, max: 50, unit: " বি. ডলার" },
          { label: "এপ্রিল ২০২৬", value: 30, max: 50, unit: " বি. ডলার" },
        ],
      },
      {
        text: "রাজস্ব আদায় জিডিপির তুলনায় খুবই কম (২০২৬–২৭ সম্ভাব্য)",
        source: "Prothom Alo",
        bars: [{ label: "জিডিপির অংশ", value: 8.5, max: 100, unit: "%" }],
      },
      {
        text: "ভালো দিক: প্রবাসী আয় শক্তিশালী; এলডিসি উত্তরণ ২০২৯ পর্যন্ত স্থগিত",
        source: "ADB; জাতিসংঘ",
      },
    ],
  },
  {
    audio: "scene5_outlook.mp3",
    images: ["solar.png", "city-aerial.png"],
    title: "সামনে কী?",
    subtitle: "বিশেষজ্ঞদের পরামর্শ ও সতর্ক পূর্বাভাস",
    accent: "#B79CFF",
    items: [
      { text: "ব্যাংক খাতের পরিষ্কার ও জবাবদিহি", source: "IMF; Prothom Alo" },
      {
        text: "রাজস্ব বাড়ানো, ভর্তুকি যুক্তিসংগত করা, ঝুঁকিতে থাকাদের সুরক্ষা",
        source: "IMF",
      },
      {
        text: "বিদ্যুৎ-গ্যাসে স্বচ্ছতা ও নির্ভরযোগ্য সরবরাহ",
        source: "Prothom Alo",
      },
      {
        text: "সরকার ও বিরোধীর দূরত্ব নিয়ে বিশ্লেষকদের উদ্বেগ",
        source: "The Daily Star (মতামত)",
      },
      {
        text: "সংস্কার না হলে মাঝারি মেয়াদে প্রবৃদ্ধি ৩%-এর নিচে নামতে পারে",
        source: "IMF (জুলাই ২০২৬)",
      },
      { text: "এটি নিশ্চিত ভবিষ্যদ্বাণী নয়, একটি সতর্ক পূর্বাভাস" },
    ],
  },
];

const DEFAULT_DURATIONS = [15.912, 51.912, 73.392, 40.056, 46.416];

const toFrames = (seconds: number) => Math.ceil(seconds * FPS);

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
const toBn = (s: string) => s.replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
const decimalsOf = (n: number) => (String(n).split(".")[1] ?? "").length;

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

const getAudioSeconds = (src: string) =>
  new Promise<number>((resolve, reject) => {
    const audio = document.createElement("audio");
    audio.preload = "metadata";
    audio.onloadedmetadata = () => resolve(audio.duration);
    audio.onerror = () => reject(new Error(`Cannot read audio: ${src}`));
    audio.src = src;
  });

const calculateMetadata: CalculateMetadataFunction<Props> = async () => {
  const durations = await Promise.all(
    SCENES.map((scene) => getAudioSeconds(staticFile(`voice/${scene.audio}`))),
  );
  const total = durations.reduce((sum, d) => sum + toFrames(d), 0);
  return { durationInFrames: total, props: { durations } };
};

const BarRow: React.FC<{ bar: Bar; progress: number; accent: string }> = ({
  bar,
  progress,
  accent,
}) => {
  const shown = bar.value * progress;
  const label = toBn(shown.toFixed(decimalsOf(bar.value)));
  return (
    <div style={{ marginTop: 14 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          color: "#CFE0F5",
          fontSize: 24,
        }}
      >
        <span>{bar.label}</span>
        <span style={{ color: accent, fontWeight: 700 }}>
          {label}
          {bar.unit}
        </span>
      </div>
      <div
        style={{
          height: 16,
          backgroundColor: "rgba(255,255,255,0.18)",
          borderRadius: 8,
          marginTop: 6,
        }}
      >
        <div
          style={{
            width: `${(shown / bar.max) * 100}%`,
            height: 16,
            backgroundColor: accent,
            borderRadius: 8,
          }}
        />
      </div>
    </div>
  );
};

const SceneView: React.FC<{
  scene: SceneData;
  frames: number;
}> = ({ scene, frames }) => {
  const frame = useCurrentFrame();

  const INTRO = 45;
  const itemSlot = (frames - INTRO) / scene.items.length;
  const imageSlot = frames / scene.images.length;

  const sceneOpacity = interpolate(
    frame,
    [0, 20, frames - 15, frames],
    [0, 1, 1, 0],
    clamp,
  );

  const activeIndex = Math.min(
    scene.items.length - 1,
    Math.max(0, Math.floor((frame - INTRO) / itemSlot)),
  );
  const slotFrame = frame - INTRO - activeIndex * itemSlot;
  const item = scene.items[activeIndex];

  const itemOpacity = interpolate(
    slotFrame,
    [0, 15, itemSlot - 15, itemSlot],
    [0, 1, 1, 0],
    clamp,
  );
  const moveY = interpolate(slotFrame, [0, 15], [30, 0], clamp);
  const barProgress = interpolate(slotFrame, [10, 50], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ opacity: sceneOpacity }}>
      {scene.images.map((name, i) => {
        const start = i * imageSlot;
        if (frame < start - 15) {
          return null;
        }
        const opacity =
          i === 0 ? 1 : interpolate(frame, [start - 15, start], [0, 1], clamp);
        const scale = interpolate(
          frame,
          [start, start + imageSlot],
          [1, 1.12],
          clamp,
        );
        return (
          <Img
            key={name}
            src={staticFile(`images/${name}`)}
            style={{
              position: "absolute",
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity,
              transform: `scale(${scale})`,
              translate: "-16.1px -9px"
            }}
          />
        );
      })}

      <AbsoluteFill
        style={{
          background:
            "linear-gradient(90deg, rgba(5,15,30,0.92) 0%, rgba(5,15,30,0.78) 55%, rgba(5,15,30,0.4) 100%)",
        }}
      />

      <AbsoluteFill style={{ padding: "40px 70px" }}>
        <div style={{ color: "white", fontSize: 52, fontWeight: 700 }}>
          {scene.title}
        </div>
        <div style={{ color: "#B7C8DE", fontSize: 24, marginTop: 4 }}>
          {scene.subtitle}
        </div>

        <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
          <div
            style={{
              opacity: itemOpacity,
              transform: `translateY(${moveY}px)`,
              borderLeft: `10px solid ${scene.accent}`,
              backgroundColor: "rgba(8,20,40,0.72)",
              padding: "24px 36px",
              maxWidth: 1000,
              borderRadius: 12,
            }}
          >
            <div
              style={{
                color: "white",
                fontSize: 38,
                fontWeight: 700,
                lineHeight: 1.4,
              }}
            >
              {item.text}
            </div>
            {item.bars
              ? item.bars.map((bar) => (
                  <BarRow
                    key={bar.label}
                    bar={bar}
                    progress={barProgress}
                    accent={scene.accent}
                  />
                ))
              : null}
            {item.source ? (
              <div
                style={{ color: scene.accent, fontSize: 24, marginTop: 14 }}
              >
                উৎস: {item.source}
              </div>
            ) : null}
          </div>
        </div>

        <div style={{ display: "flex", gap: 12, marginBottom: 14 }}>
          {scene.items.map((_, i) => (
            <div
              key={i}
              style={{
                width: 14,
                height: 14,
                borderRadius: 7,
                backgroundColor:
                  i === activeIndex ? scene.accent : "rgba(255,255,255,0.25)",
              }}
            />
          ))}
        </div>
        <div
          style={{
            height: 8,
            backgroundColor: "rgba(255,255,255,0.2)",
            borderRadius: 4,
          }}
        >
          <div
            style={{
              width: `${(frame / frames) * 100}%`,
              height: 8,
              backgroundColor: scene.accent,
              borderRadius: 4,
            }}
          />
        </div>
        <div style={{ color: "#9FB3CC", fontSize: 18, marginTop: 8 }}>
          তথ্য: ১৫ নভেম্বর ২০২৬ পর্যন্ত। সংখ্যাগুলো বিভিন্ন সংস্থার অনুমান,
          উৎসভেদে ভিন্ন হতে পারে।
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const MyComposition = () => {
  return (
    <Composition
      id="MyComp"
      component={MyComponent}
      durationInFrames={DEFAULT_DURATIONS.reduce(
        (sum, d) => sum + toFrames(d),
        0,
      )}
      fps={FPS}
      width={1280}
      height={720}
      defaultProps={{ durations: DEFAULT_DURATIONS }}
      calculateMetadata={calculateMetadata}
    />
  );
};

export const MyComponent: React.FC<Props> = ({ durations }) => {
  const frames = durations.map(toFrames);
  const starts = frames.map((_, i) =>
    frames.slice(0, i).reduce((sum, f) => sum + f, 0),
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B1F3A", fontFamily }}>
      {SCENES.map((scene, index) => (
        <Sequence
          key={scene.audio}
          from={starts[index]}
          durationInFrames={frames[index]}
        >
          <Audio src={staticFile(`voice/${scene.audio}`)} />
          <SceneView scene={scene} frames={frames[index]} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};