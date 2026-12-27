"use client";
import {
  useState,
  useRef,
  useEffect,
  type CSSProperties,
  type ReactNode,
  type PointerEvent,
} from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import {
  Home,
  Users,
  Orbit,
  Compass,
  ArrowLeft,
  ArrowRight,
  Play,
  Pause,
  ChevronsDown,
  RotateCcw,
  X,
  Volume2,
  VolumeX,
} from "lucide-react";

const nav = [
  ["Home", Home],
  ["Characters", Users],
  ["Worlds", Orbit],
  ["Explore", Compass],
] as const;
const cast = [
  {
    id: "ren",
    name: "Ren Kuroda",
    title: "The ember ronin",
    element: "Fire",
    color: "#ff173e",
    bio: "A runaway swordsman who laughs in the face of danger. His blade burns with the memories of a city he swore to protect.",
  },
  {
    id: "aki",
    name: "Aki Hoshino",
    title: "The dawn archer",
    element: "Sunlight",
    color: "#ffad37",
    bio: "A patient hunter with a gift for finding lost things. At first light, her arrows trace a path through the sealed gates of the kingdom.",
  },
  {
    id: "sora",
    name: "Sora Rei",
    title: "The storm keeper",
    element: "Lightning",
    color: "#ad8bff",
    bio: "A quiet scholar with a rebellious streak. He collects forbidden stories and calls down thunder to keep them from disappearing.",
  },
];
const worlds = [
  {
    id: "city",
    name: "Neon Tokyo",
    color: cast[0].color,
    bio: "Above the last train line, a crimson moon reveals a second city hidden in the skyline.",
  },
  {
    id: "kingdom",
    name: "Crimson Kingdom",
    color: cast[1].color,
    bio: "Beyond a thousand scarlet gates, an ancient fortress waits in an autumn that never ends.",
  },
  {
    id: "realm",
    name: "Celestial Realm",
    color: cast[2].color,
    bio: "Where rivers tumble into open sky, drifting temples guard the birthplace of the stars.",
  },
];
const shots = [
  ["city", "One moon rises"],
  ["ren", "Three guardians"],
  ["kingdom", "Across the gates"],
  ["aki", "Follow the light"],
  ["realm", "Beyond the clouds"],
  ["sora", "Awaken the storm"],
  ["end", "Your story begins here."],
  ["hero", "ANIMEVERSE"],
];
function wrap(n: number) {
  return (n + 3) % 3;
}
function accent(color: string) {
  return { "--accent": color } as CSSProperties;
}
function Action({
  children,
  href,
  onClick,
  outline = false,
}: {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  outline?: boolean;
}) {
  const Tag = href ? "a" : "button";
  function magnet(e: PointerEvent<HTMLElement>) {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.translate = [
      (e.clientX - r.left - r.width / 2) * 0.08 + "px",
      (e.clientY - r.top - r.height / 2) * 0.2 + "px",
    ].join(" ");
  }
  return (
    <Tag
      className={"action " + (outline ? "outline" : "")}
      href={href}
      onClick={onClick}
      onPointerMove={magnet}
      onPointerLeave={(e) => (e.currentTarget.style.translate = "")}
    >
      <svg aria-hidden className="border">
        <rect x="0" y="0" width="100%" height="100%" rx="6" pathLength="100" />
      </svg>
      {children}
    </Tag>
  );
}
function Atmosphere({ variant = 0 }: { variant?: number }) {
  return (
    <div className={"air air" + variant} aria-hidden>
      <div className="mist" />
      {Array.from({ length: 32 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 37) % 100) + "%",
            top: ((i * 53) % 100) + "%",
            animationDelay: -i * 0.71 + "s",
            animationDuration: 5 + (i % 6) + "s",
          }}
        />
      ))}
    </div>
  );
}
function Scene({
  id,
  children,
  color,
  paused,
}: {
  id: string;
  children: ReactNode;
  color: string;
  paused: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const shift = useTransform(scrollYProgress, [0, 0.5, 1], ["-9%", "0%", "9%"]);
  return (
    <section ref={ref} id={id} style={accent(color)} aria-label={id}>
      <motion.div className="parallax" style={{ y: paused ? 0 : shift }}>
        {children}
      </motion.div>
    </section>
  );
}
function Controls({
  label,
  index,
  onChange,
}: {
  label: string;
  index: number;
  onChange: (n: number) => void;
}) {
  return (
    <div className="controls">
      <button
        aria-label={"Previous " + label}
        onClick={() => onChange(wrap(index - 1))}
      >
        <ArrowLeft />
      </button>
      <button
        aria-label={"Next " + label}
        onClick={() => onChange(wrap(index + 1))}
      >
        <ArrowRight />
      </button>
      <strong>0{index + 1}</strong>
      <span className="meter">
        <i style={{ width: ((index + 1) * 100) / 3 + "%" }} />
      </span>
      <small>03</small>
    </div>
  );
}
function Trailer({ onDismiss }: { onDismiss: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [shot, setShot] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);
  const audio = useRef<HTMLAudioElement>(null);
  const ended = shot === shots.length;
  const frame = Math.min(shot, shots.length - 1);
  useEffect(() => {
    const score = audio.current!;
    if (!playing) {
      score.pause();
      return;
    }
    void score.play().catch(() => {
      if (!score.paused) return;
      setPlaying(false);
    });
  }, [playing]);
  return (
    <dialog
      ref={ref}
      aria-label="Animeverse trailer"
      onClose={onDismiss}
      onClick={(e) => {
        if (e.target === ref.current) ref.current?.close();
      }}
    >
      <audio
        ref={audio}
        src="/score.mp3"
        muted={muted}
        onTimeUpdate={(e) => {
          const current = Math.floor(e.currentTarget.currentTime / 3);
          if (current >= shots.length) {
            setPlaying(false);
            setShot(shots.length);
          } else setShot(current);
        }}
      />
      <div className={"movie " + (!playing ? "paused" : "")}>
        <div
          className="frame"
          key={frame}
          style={{ backgroundImage: "url(/" + shots[frame][0] + ".webp)" }}
        >
          <h2>{shots[frame][1]}</h2>
        </div>
        <button
          className="close"
          aria-label="Close trailer"
          onClick={() => ref.current?.close()}
        >
          <X />
        </button>
        <div className="transport">
          <button
            aria-label={
              ended ? "Replay" : playing ? "Pause trailer" : "Play trailer"
            }
            onClick={() => {
              if (ended) {
                setShot(0);
                audio.current!.currentTime = 0;
              }
              setPlaying(!playing);
            }}
          >
            {ended ? <RotateCcw /> : playing ? <Pause /> : <Play />}
          </button>
          <progress value={frame + 1} max={shots.length} />
          <button
            aria-label={muted ? "Unmute" : "Mute"}
            onClick={() => {
              setMuted(!muted);
            }}
          >
            {muted ? <VolumeX /> : <Volume2 />}
          </button>
        </div>
      </div>
    </dialog>
  );
}
export default function Page() {
  const [active, setActive] = useState("Home");
  const [hero, setHero] = useState(0);
  const [person, setPerson] = useState(0);
  const [world, setWorld] = useState(0);
  const [sound, setSound] = useState(false);
  const [movie, setMovie] = useState(false);
  const [freeze, setFreeze] = useState<boolean | null>(null);
  const reduced = useReducedMotion();
  const paused = freeze ?? !!reduced;
  const audio = useRef<HTMLAudioElement>(null);
  const root = useRef<HTMLElement>(null);
  const start = useRef({ x: 0, y: 0 });
  const character = cast[person],
    place = worlds[world];
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.classList.toggle("visible", entry.isIntersecting);
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    document
      .querySelectorAll("section")
      .forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (sound && !movie)
      void audio.current?.play().catch(() => setSound(false));
    else audio.current?.pause();
  }, [sound, movie]);
  useEffect(() => {
    if (paused) return;
    const node = root.current!;
    function move(e: globalThis.PointerEvent) {
      if (e.pointerType !== "mouse") return;
      node.style.setProperty("--mx", e.clientX + "px");
      node.style.setProperty("--my", e.clientY + "px");
      node.style.setProperty(
        "--pan",
        (e.clientX / innerWidth - 0.5) * -24 + "px",
      );
      node.style.setProperty(
        "--tilt",
        (e.clientY / innerHeight - 0.5) * -16 + "px",
      );
    }
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [paused]);
  function swipe(index: number, set: (i: number) => void) {
    return {
      onTouchStart: (e: React.TouchEvent) =>
        (start.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }),
      onTouchEnd: (e: React.TouchEvent) => {
        const delta = start.current.x - e.changedTouches[0].clientX;
        if (
          Math.abs(delta) >
          Math.max(65, Math.abs(start.current.y - e.changedTouches[0].clientY))
        )
          set(wrap(index + Math.sign(delta)));
      },
    };
  }
  return (
    <main ref={root} className={paused ? "paused" : ""}>
      <audio ref={audio} src="/score.mp3" loop preload="none" />
      <div className="cursor" aria-hidden />
      <header className={active === "Home" ? "" : "away"}>
        <a className="brand" href="#Home">
          <img src="/icon.svg" alt="" />
          ANIMEVERSE
        </a>
        <nav>
          {nav.map(([name, Icon]) => (
            <a
              key={name}
              href={"#" + name}
              aria-current={active === name ? "location" : undefined}
              onClick={() => navigator.vibrate?.(12)}
            >
              <Icon />
              {name}
            </a>
          ))}
        </nav>
        <div className="tools">
          <button
            className="sound"
            aria-label="Ambient sound"
            aria-pressed={sound}
            onClick={() => setSound(!sound)}
          >
            <span aria-hidden>
              {[7, 15, 22, 12, 18, 8].map((h, i) => (
                <i
                  key={h}
                  style={{ height: h, animationDelay: -i * 0.21 + "s" }}
                />
              ))}
            </span>
            Sound {sound ? "on" : "off"}
          </button>
          <button
            className="pause"
            aria-label={paused ? "Resume motion" : "Pause motion"}
            onClick={() => setFreeze(!paused)}
          >
            {paused ? <Play /> : <Pause />}
          </button>
        </div>
      </header>
      <Scene id="Home" paused={paused} color={cast[hero].color}>
        <div {...swipe(hero, setHero)}>
          <div className="sky" key={hero}>
            {hero === 0 ? (
              <div className="ronin">
                <div className="hair" />
                <div className="scarf" />
                <div className="eye" />
              </div>
            ) : (
              <img
                className="alternate"
                src={"/" + cast[hero].id + ".webp"}
                alt=""
              />
            )}
          </div>
          <div className="shade" />
          <Atmosphere variant={hero} />
          <button
            className="charge"
            aria-label={"Channel " + cast[hero].element + " energy"}
            onClick={(e) => {
              const el = e.currentTarget;
              el.classList.remove("pulse");
              void el.offsetWidth;
              el.classList.add("pulse");
            }}
          >
            <svg viewBox="0 0 500 600" preserveAspectRatio="none">
              <path d="M490 38Q-380 600 505 360M540 100Q-400 690 500 400" />
            </svg>
          </button>
          <div className="intro">
            <h1>
              <span>Enter the</span>
              <img
                fetchPriority="high"
                src="/title.webp"
                alt="Anime Universe."
              />
            </h1>
            <p>Beyond reality. Beyond imagination.</p>
            <div className="buttons">
              <Action href="#Characters">
                Explore Universe <ArrowRight />
              </Action>
              <Action outline onClick={() => setMovie(true)}>
                <Play fill="currentColor" />
                Watch Trailer
              </Action>
            </div>
          </div>
          <div className="scene-picker">
            {cast.map((c, i) => (
              <button
                key={c.id}
                aria-label={"Show " + c.name}
                aria-pressed={i === hero}
                onClick={() => setHero(i)}
              />
            ))}
          </div>
        </div>
        <div className="foot">
          <Controls label="scene" index={hero} onChange={setHero} />
          <a className="scroll" href="#Characters">
            Scroll to explore
            <ChevronsDown />
          </a>
          <div className="caption">
            <small>
              0{hero + 1} / {worlds[hero].name}
            </small>
            <b>{cast[hero].name}</b>
          </div>
        </div>
      </Scene>
      <Scene id="Characters" color={character.color} paused={paused}>
        <div className="panel" {...swipe(person, setPerson)}>
          <div className="art" key={character.id}>
            <img
              loading="lazy"
              src={"/" + character.id + ".webp"}
              alt={character.name + " wielding " + character.element}
            />
            <Atmosphere variant={person} />
          </div>
          <div className="copy">
            <span className="kicker">Characters</span>
            <div aria-live="polite" aria-atomic="true">
              <div key={person} className="reveal">
                <h2>{character.name}</h2>
                <h3>{character.title}</h3>
                <p>{character.bio}</p>
              </div>
            </div>
            <Controls label="character" index={person} onChange={setPerson} />
          </div>
        </div>
      </Scene>
      <Scene id="Worlds" color={place.color} paused={paused}>
        <div className="portal" {...swipe(world, setWorld)}>
          <div className="art" key={place.id}>
            <img loading="lazy" src={"/" + place.id + ".webp"} alt="" />
            <Atmosphere variant={world} />
          </div>
          <div className="copy">
            <span className="kicker">Explore worlds</span>
            <div aria-live="polite" aria-atomic="true">
              <div key={world} className="reveal">
                <h2>{place.name}</h2>
                <p>{place.bio}</p>
              </div>
            </div>
            <div className="locations">
              {worlds.map((w, i) => (
                <button
                  key={w.id}
                  aria-pressed={world === i}
                  onClick={() => setWorld(i)}
                >
                  <small>0{i + 1}</small>
                  {w.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Scene>
      <Scene id="Explore" color="#ff2346" paused={paused}>
        <div className="art">
          <img
            loading="lazy"
            src="/end.webp"
            alt="Ren looking over Tokyo at sunrise"
          />
          <Atmosphere />
        </div>
        <div className="copy">
          <h2>
            Your story
            <br />
            begins here.
          </h2>
          <Action href="#Home">
            Explore Again <RotateCcw />
          </Action>
        </div>
      </Scene>
      {movie && <Trailer onDismiss={() => setMovie(false)} />}
    </main>
  );
}
