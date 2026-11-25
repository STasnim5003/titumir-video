/// <reference lib="dom" />
import {
  AbsoluteFill,
  Audio,
  CalculateMetadataFunction,
  Composition,
  Img,
  Sequence,
  interpolate,
  random,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/NotoSansBengali";

const { fontFamily } = loadFont("normal", {
  weights: ["400", "700"],
  subsets: ["bengali", "latin"],
});

const FPS = 30;
const W = 1080; // vertical Short
const H = 1920;
const GOLD = "#F2B84B";

type Props = { durations: number[] };
type Crop = { l: number; r: number; t: number; b: number };
type Photo = {
  file: string;
  width: number; // how wide the picture is shown (pixels)
  aspect?: number; // height / width, only needed when crop is used
  crop?: Crop; // cuts away blurred borders
  label?: string; // small tag under the picture. Use "" to remove it.
};
type Grade = { filter: string; tint: string; glow: string; vignette: number };
type SceneData = {
  audio: string;
  text: string;
  mode: "photo" | "cards";
  photo: Photo;
  grade: Grade;
  zoom: [number, number];
  origin: string;
};

const SYMBOLIC = "প্রতীকী চিত্র";
const IMAGINED = "কল্পিত চিত্র";

const SCENES: SceneData[] = [
  {
    audio: "scene1.mp3",
    mode: "photo",
    text: "১৮৩১ সাল। বাংলার এক গ্রামে দাঁড়িয়ে আছে বাঁশের তৈরি এক দুর্গ। সামনে ব্রিটিশ বাহিনী। সঙ্গে কামান। প্রশ্ন একটাই—কামানের গোলার সামনে বাঁশ কতক্ষণ টিকবে?",
    photo: { file: "fort-attack.png", width: 980, label: SYMBOLIC },
    grade: {
      filter: "sepia(0.3) contrast(1.08) saturate(1.1) brightness(0.98)",
      tint: "rgba(255,140,60,0.14)",
      glow: "#ff9a3c",
      vignette: 0.55,
    },
    zoom: [1, 1.06],
    origin: "55% 50%",
  },
  {
    audio: "scene2.mp3",
    mode: "photo",
    text: "এই অসম লড়াইয়ের নেতৃত্বে ছিলেন সৈয়দ মীর নিসার আলী। ইতিহাস তাঁকে চেনে তিতুমীর নামে।",
    photo: { file: "leader.png", width: 1000, label: SYMBOLIC },
    grade: {
      filter: "sepia(0.5) contrast(1.05) brightness(1)",
      tint: "rgba(200,150,80,0.12)",
      glow: "#e9c46a",
      vignette: 0.5,
    },
    zoom: [1, 1.06],
    origin: "20% 40%",
  },
  {
    audio: "scene3.mp3",
    mode: "cards",
    text: "তাঁর আন্দোলনের শুরুটা শুধু ইংরেজদের বিরুদ্ধে ছিল না। স্থানীয় জমিদারদের নিপীড়ন, ধর্মীয় বিরোধ আর কৃষকদের ওপর অত্যাচার—সব মিলিয়ে বাংলার গ্রামাঞ্চলে জমছিল ক্ষোভ।",
    photo: { file: "fort-attack.png", width: 980, label: "" },
    grade: {
      filter: "none",
      tint: "rgba(120,20,10,0.38)",
      glow: "#ff5a36",
      vignette: 0.75,
    },
    zoom: [1, 1],
    origin: "50% 50%",
  },
  {
    audio: "scene4.mp3",
    mode: "photo",
    text: "তিতুমীর সংগঠিত করলেন অনুসারীদের। প্রতিরোধ ছড়িয়ে পড়ল বারাসাত অঞ্চলে। স্থানীয় ক্ষমতার সঙ্গে সংঘাত ক্রমেই রূপ নিল কোম্পানি শাসনের বিরুদ্ধে চ্যালেঞ্জে।",
    photo: { file: "rally.png", width: 820, label: IMAGINED },
    grade: {
      filter: "sepia(0.15) contrast(1.1) saturate(1.1)",
      tint: "rgba(255,170,70,0.12)",
      glow: "#ffb347",
      vignette: 0.55,
    },
    zoom: [1, 1.07],
    origin: "50% 40%",
  },
  {
    audio: "scene5.mp3",
    mode: "photo",
    text: "নারকেলবেড়িয়ায় তৈরি হলো বাঁশের কেল্লা। বাঁশ, মাটি আর স্থানীয় উপকরণে গড়া সেই প্রতিরক্ষা ঘাঁটি হয়ে উঠল বিদ্রোহের প্রতীক। কিন্তু সামনে আসছিল আরও বড় বিপদ।",
    photo: { file: "fort.png", width: 760, label: SYMBOLIC },
    grade: {
      filter: "sepia(0.2) contrast(1.08) saturate(1.1) brightness(1.02)",
      tint: "rgba(255,180,90,0.14)",
      glow: "#ffcf99",
      vignette: 0.5,
    },
    zoom: [1, 1.08],
    origin: "50% 40%",
  },
  {
    audio: "scene6.mp3",
    mode: "photo",
    text: "১৮ নভেম্বর, ১৮৩১। ব্রিটিশ ইস্ট ইন্ডিয়া কোম্পানির বাহিনী এগিয়ে এল নারকেলবেড়িয়ার দিকে। একদিকে প্রশিক্ষিত সৈন্য আর কামান। অন্যদিকে তিতুমীরের অনুসারীরা—সীমিত অস্ত্র নিয়ে প্রতিরোধের প্রস্তুতিতে।",
    photo: {
      file: "battle.png",
      width: 980,
      aspect: 0.674,
      crop: { l: 0.04, r: 0.04, t: 0.14, b: 0.15 },
      label: SYMBOLIC,
    },
    grade: {
      filter: "grayscale(0.15) contrast(1.12) brightness(0.95)",
      tint: "rgba(80,110,160,0.18)",
      glow: "#9fb8d8",
      vignette: 0.6,
    },
    zoom: [1, 1.12],
    origin: "30% 45%",
  },
  {
    audio: "scene7.mp3",
    mode: "photo",
    text: "১৯ নভেম্বর। কামানের আঘাতে ভেঙে পড়ল বাঁশের কেল্লার প্রতিরক্ষা। তিতুমীর নিহত হলেন। বিদ্রোহ সামরিকভাবে পরাজিত হলো।",
    photo: {
      file: "battle.png",
      width: 980,
      aspect: 0.674,
      crop: { l: 0.04, r: 0.04, t: 0.14, b: 0.15 },
      label: SYMBOLIC,
    },
    grade: {
      filter: "contrast(1.2) brightness(0.8) saturate(0.9)",
      tint: "rgba(160,30,10,0.3)",
      glow: "#ff5a36",
      vignette: 0.78,
    },
    zoom: [1.2, 1.5],
    origin: "28% 40%",
  },
  {
    audio: "scene8.mp3",
    mode: "photo",
    text: "তিতুমীরের কেল্লা কামান থামাতে পারেনি। কিন্তু তাঁর প্রতিরোধ দেখিয়ে দিয়েছিল—বাংলার গ্রামাঞ্চলেও কোম্পানির কর্তৃত্বকে চ্যালেঞ্জ করা সম্ভব।",
    photo: { file: "leader.png", width: 1000, label: SYMBOLIC },
    grade: {
      filter: "sepia(0.3) contrast(1.05) brightness(1)",
      tint: "rgba(255,200,120,0.12)",
      glow: "#ffd27a",
      vignette: 0.45,
    },
    zoom: [1, 1.08],
    origin: "75% 50%",
  },
  {
    audio: "scene9.mp3",
    mode: "photo",
    text: "কেল্লা ধ্বংস হয়েছিল। তিতুমীরও বেঁচে ফেরেননি। তবু প্রায় দুই শতাব্দী পরেও মানুষ মনে রেখেছে সেই বাঁশের কেল্লা। কারণ ইতিহাসে সব পরাজয় বিস্মৃত হয় না। Bengal Unfolded — ইতিহাসের আড়ালে থাকা গল্প।",
    photo: { file: "fort.png", width: 760, label: SYMBOLIC },
    grade: {
      filter: "sepia(0.2) contrast(1.1) brightness(0.9)",
      tint: "rgba(120,60,100,0.2)",
      glow: "#c4642a",
      vignette: 0.65,
    },
    zoom: [1, 1.1],
    origin: "50% 50%",
  },
];

const DEFAULT_DURATIONS = [12.7, 6.2, 10.5, 10.6, 10.8, 14.6, 9.8, 8.5, 15.3];

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

const toFrames = (seconds: number) => Math.ceil(seconds * FPS);
const fade = (frame: number, start: number, len = 18) =>
  interpolate(frame, [start, start + len], [0, 1], clamp);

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

// ---------- Text pieces ----------

const Title: React.FC<{
  children: React.ReactNode;
  top: number;
  size: number;
  show: number;
  color?: string;
}> = ({ children, top, size, show, color = "white" }) => (
  <div
    style={{
      position: "absolute",
      left: 50,
      right: 50,
      top,
      textAlign: "center",
      color,
      fontSize: size,
      fontWeight: 700,
      lineHeight: 1.3,
      opacity: show,
      transform: `translateY(${(1 - show) * 30}px)`,
      textShadow: "0 4px 24px rgba(0,0,0,0.8)",
    }}
  >
    {children}
  </div>
);

const GRIEVANCES = ["জমিদারদের নিপীড়ন", "ধর্মীয় বিরোধ", "কৃষকদের ওপর অত্যাচার"];

const Card: React.FC<{ text: string; top: number; show: number }> = ({
  text,
  top,
  show,
}) => (
  <div
    style={{
      position: "absolute",
      left: 80,
      right: 80,
      top,
      padding: "26px 40px",
      borderLeft: "12px solid #ff6b4a",
      backgroundColor: "rgba(15,6,6,0.72)",
      borderRadius: 14,
      color: "white",
      fontSize: 54,
      fontWeight: 700,
      opacity: show,
      transform: `translateX(${(1 - show) * -80}px)`,
    }}
  >
    {text}
  </div>
);

// On-screen titles for each scene (your boss's text and phrases from the script)
const Titles: React.FC<{ index: number; frames: number }> = ({
  index,
  frames,
}) => {
  const frame = useCurrentFrame();
  const at = (p: number) => Math.round(frames * p);
  switch (index) {
    case 0:
      return (
        <Title top={230} size={62} show={fade(frame, 10)}>
          বাঁশ বনাম কামান | ১৮৩১
        </Title>
      );
    case 1:
      return (
        <>
          <Title
            top={240}
            size={64}
            show={fade(frame, 8) * (1 - fade(frame, at(0.58), 12))}
          >
            সৈয়দ মীর নিসার আলী
          </Title>
          <Title top={220} size={130} color={GOLD} show={fade(frame, at(0.6))}>
            তিতুমীর
          </Title>
        </>
      );
    case 2:
      return (
        <>
          {GRIEVANCES.map((text, k) => (
            <Card
              key={text}
              text={text}
              top={430 + k * 210}
              show={fade(frame, at(0.3 + k * 0.12))}
            />
          ))}
          <Title top={1060} size={100} color="#ff7b5c" show={fade(frame, at(0.8))}>
            জমছিল ক্ষোভ
          </Title>
        </>
      );
    case 3:
      return (
        <Title top={240} size={80} color={GOLD} show={fade(frame, at(0.38))}>
          বারাসাত অঞ্চল
        </Title>
      );
    case 4:
      return (
        <Title top={240} size={90} show={fade(frame, 8)}>
          নারকেলবেড়িয়া
        </Title>
      );
    case 5:
      return (
        <Title top={230} size={84} color={GOLD} show={fade(frame, 8)}>
          ১৮ নভেম্বর ১৮৩১
        </Title>
      );
    case 6:
      return (
        <Title top={230} size={56} color={GOLD} show={fade(frame, 8)}>
          ১৯ নভেম্বর ১৮৩১ — নারকেলবেড়িয়া
        </Title>
      );
    case 7:
      return (
        <Title top={220} size={52} color={GOLD} show={fade(frame, at(0.55))}>
          কোম্পানির কর্তৃত্বকে চ্যালেঞ্জ করা সম্ভব
        </Title>
      );
    case 8: {
      const end = fade(frame, at(0.72), 20);
      return (
        <>
          <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${end * 0.7})` }} />
          <Title top={800} size={100} color={GOLD} show={end}>
            Bengal Unfolded
          </Title>
          <Title top={940} size={46} show={end}>
            ইতিহাসের আড়ালে থাকা গল্প
          </Title>
        </>
      );
    }
    default:
      return null;
  }
};

// ---------- The picture ----------

const Picture: React.FC<{
  photo: Photo;
  zoom: number;
  origin: string;
  show: number;
  filter: string;
}> = ({ photo, zoom, origin, show, filter }) => {
  const frameStyle: React.CSSProperties = {
    width: photo.width,
    overflow: "hidden",
    borderRadius: 8,
    boxShadow: "0 20px 60px rgba(0,0,0,0.65)",
    border: "2px solid rgba(255,255,255,0.14)",
    opacity: show,
    transform: `translateY(${(1 - show) * 24}px)`,
    filter,
    position: "relative",
  };
  const src = staticFile(`images/${photo.file}`);

  if (!photo.crop) {
    return (
      <div style={frameStyle}>
        <div style={{ transform: `scale(${zoom})`, transformOrigin: origin }}>
          <Img
            src={src}
            style={{ width: "100%", height: "auto", display: "block" }}
          />
        </div>
      </div>
    );
  }

  const c = photo.crop;
  const aspect = photo.aspect ?? 0.67;
  const visW = 1 - c.l - c.r;
  const visH = (1 - c.t - c.b) * aspect;
  const boxH = (photo.width * visH) / visW;
  const imgW = photo.width / visW;
  return (
    <div style={{ ...frameStyle, height: boxH }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${zoom})`,
          transformOrigin: origin,
        }}
      >
        <Img
          src={src}
          style={{
            position: "absolute",
            width: imgW,
            left: -c.l * imgW,
            top: -c.t * imgW * aspect,
          }}
        />
      </div>
    </div>
  );
};

const PhotoScene: React.FC<{
  scene: SceneData;
  frames: number;
  index: number;
}> = ({ scene, frames, index }) => {
  const frame = useCurrentFrame();
  const { photo, grade } = scene;
  const cards = scene.mode === "cards";
  const isFall = index === 6;

  const zoom = interpolate(frame, [0, frames], scene.zoom, clamp);
  const show = fade(frame, 4, 16);

  // camera shake and flashes in the "fall" scene
  const pulse = isFall ? Math.max(0, 1 - (frame % 45) / 10) : 0;
  const shakeX = isFall ? (random(`sx${frame}`) - 0.5) * 14 * pulse : 0;
  const shakeY = isFall ? (random(`sy${frame}`) - 0.5) * 14 * pulse : 0;

  // soft moving light
  const rise = index === 7 ? 0.6 + 0.8 * (frame / frames) : 1;
  const glowOpacity = (0.35 + 0.15 * Math.sin(frame / 40)) * rise;
  const gx = 25 + 12 * Math.sin(frame / 120);

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${shakeX}px, ${shakeY}px)`,
        }}
      >
        <Img
          src={staticFile(`images/${photo.file}`)}
          style={{
            position: "absolute",
            width: W,
            height: H,
            objectFit: "cover",
            transform: "scale(1.25)",
            filter: `blur(30px) brightness(${cards ? 0.3 : 0.4}) saturate(1.2)`,
          }}
        />
        {cards ? null : (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 390,
              height: 880,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Picture
              photo={photo}
              zoom={zoom}
              origin={scene.origin}
              show={show}
              filter={grade.filter}
            />
            {photo.label ? (
              <div
                style={{
                  marginTop: 14,
                  color: "rgba(255,255,255,0.7)",
                  fontSize: 24,
                  opacity: show,
                }}
              >
                {photo.label}
              </div>
            ) : null}
          </div>
        )}
      </div>

      <AbsoluteFill style={{ backgroundColor: grade.tint }} />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${gx}% 30%, ${grade.glow} 0%, rgba(0,0,0,0) 55%)`,
          opacity: glowOpacity,
          mixBlendMode: "screen",
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 40%, rgba(0,0,0,${grade.vignette}) 100%)`,
        }}
      />
      {isFall ? (
        <>
          <AbsoluteFill style={{ backgroundColor: "#ffb347", opacity: pulse * 0.22 }} />
          <AbsoluteFill
            style={{
              backgroundColor: "black",
              opacity: interpolate(frame, [frames - 40, frames - 8], [0, 1], clamp),
            }}
          />
        </>
      ) : null}

      <Titles index={index} frames={frames} />
    </AbsoluteFill>
  );
};

// ---------- Captions ----------

const makeChunks = (text: string) => {
  const words = text.split(/\s+/).filter(Boolean);
  const chunks: string[] = [];
  let current = "";
  for (const word of words) {
    if (current && (current + " " + word).length > 30) {
      chunks.push(current);
      current = word;
    } else {
      current = current ? current + " " + word : word;
    }
  }
  if (current) {
    chunks.push(current);
  }
  return chunks;
};

const Captions: React.FC<{ text: string; frames: number }> = ({
  text,
  frames,
}) => {
  const frame = useCurrentFrame();
  const chunks = makeChunks(text);
  const total = chunks.reduce((sum, c) => sum + c.length, 0);
  let acc = 0;
  let active = chunks.length - 1;
  let local = 100000;
  let span = 100000;
  for (let i = 0; i < chunks.length; i++) {
    const start = (acc / total) * frames;
    const end = ((acc + chunks[i].length) / total) * frames;
    if (frame < end) {
      active = i;
      local = frame - start;
      span = end - start;
      break;
    }
    acc += chunks[i].length;
  }
  const s = Math.max(span, 14);
  const opacity = interpolate(local, [0, 6, s - 6, s], [0, 1, 1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: 50,
        right: 50,
        top: 1290,
        height: 240,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          opacity,
          backgroundColor: "rgba(0,0,0,0.55)",
          color: "white",
          fontSize: 46,
          fontWeight: 700,
          lineHeight: 1.45,
          padding: "14px 30px",
          borderRadius: 16,
          textAlign: "center",
        }}
      >
        {chunks[active]}
      </div>
    </div>
  );
};

// ---------- Scene shell and the whole video ----------

const SceneShell: React.FC<{
  scene: SceneData;
  frames: number;
  index: number;
}> = ({ scene, frames, index }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 8, frames - 8, frames], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity }}>
      <PhotoScene scene={scene} frames={frames} index={index} />
      <div
        style={{
          position: "absolute",
          left: 40,
          top: 140,
          color: "rgba(255,255,255,0.75)",
          fontSize: 26,
        }}
      >
        <div style={{ color: GOLD, fontWeight: 700, letterSpacing: 2 }}>
          BENGAL UNFOLDED
        </div>
        <div>ঐতিহাসিক ঘটনার ভিত্তিতে নির্মিত দৃশ্য</div>
      </div>
      <Captions text={scene.text} frames={frames} />
    </AbsoluteFill>
  );
};

export const MyComposition = () => {
  return (
    <Composition
      id="MyComp"
      component={MyComponent}
      durationInFrames={DEFAULT_DURATIONS.reduce((sum, d) => sum + toFrames(d), 0)}
      fps={FPS}
      width={W}
      height={H}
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
    <AbsoluteFill style={{ backgroundColor: "black", fontFamily }} from={1605}>
      {SCENES.map((scene, index) => (
        <Sequence
          key={scene.audio}
          from={starts[index]}
          durationInFrames={frames[index]}
        >
          <Audio src={staticFile(`voice/${scene.audio}`)} />
          <SceneShell scene={scene} frames={frames[index]} index={index} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};