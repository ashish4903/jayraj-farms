/* Original illustrations for JayrajFarms. All shapes are hand-built SVG paths. */

const BIRDS = {
  hen: {
    body: '#b8662c',
    shade: '#97501f',
    wing: '#d98a45',
    tail: '#5b3417',
    tail2: '#7a4520',
    comb: '#d63a2f',
    legs: '#e6a52a',
    rooster: false,
  },
  rooster: {
    body: '#c0582a',
    shade: '#8f3a1a',
    wing: '#e39a3b',
    tail: '#1f3d33',
    tail2: '#2f5c4a',
    comb: '#d63a2f',
    legs: '#e6a52a',
    rooster: true,
  },
  kadaknath: {
    body: '#2a2530',
    shade: '#17131b',
    wing: '#3d3550',
    tail: '#1d2b2a',
    tail2: '#2f4744',
    comb: '#6b2a3f',
    legs: '#3a3340',
    rooster: true,
  },
};

function Bird({ kind = 'hen', x = 0, y = 0, scale = 1, flip = false }) {
  const c = BIRDS[kind] || BIRDS.hen;
  const transform = `translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})${flip ? ' translate(-200 0)' : ''}`;
  return (
    <g transform={transform}>
      <ellipse cx="100" cy="147" rx="56" ry="6" fill="#000" opacity="0.12" />
      {/* tail */}
      {c.rooster ? (
        <g>
          <path d="M122 92 C138 52 170 30 182 40 C168 44 152 64 140 96 Z" fill={c.tail} />
          <path d="M126 98 C150 66 178 62 186 76 C170 74 154 86 140 106 Z" fill={c.tail2} />
          <path d="M124 104 C146 92 170 98 172 112 C158 104 144 106 132 114 Z" fill={c.tail} />
        </g>
      ) : (
        <g>
          <path d="M120 86 C134 60 150 46 160 50 C154 66 146 80 132 100 Z" fill={c.tail} />
          <path d="M126 94 C142 76 160 72 166 82 C154 88 144 98 134 108 Z" fill={c.tail2} />
        </g>
      )}
      {/* legs */}
      <g stroke={c.legs} strokeWidth="4" strokeLinecap="round" fill="none">
        <path d="M90 128 L88 145 M88 145 L79 147 M88 145 L95 148" />
        <path d="M110 128 L112 145 M112 145 L104 148 M112 145 L120 147" />
      </g>
      {/* body */}
      <path
        d="M58 78 C56 56 80 46 104 56 C134 66 148 96 134 118 C120 138 82 140 66 124 C56 112 54 94 58 78 Z"
        fill={c.body}
      />
      <path
        d="M66 124 C82 140 120 138 134 118 C126 128 96 134 78 126 C70 122 66 118 66 124 Z"
        fill={c.shade}
      />
      {/* neck hackles */}
      {c.rooster && (
        <path d="M56 58 C60 78 72 90 86 90 C78 80 76 70 78 58 Z" fill={c.wing} opacity="0.9" />
      )}
      {/* wing */}
      <path d="M86 86 C100 74 128 78 134 98 C124 114 98 114 86 102 Z" fill={c.wing} />
      <g stroke={c.shade} strokeWidth="2" strokeLinecap="round" opacity="0.55" fill="none">
        <path d="M98 96 C108 92 118 94 126 100" />
        <path d="M96 104 C106 102 116 104 124 108" />
      </g>
      {/* head */}
      <circle cx="66" cy="54" r="17" fill={c.body} />
      {/* comb */}
      <path
        d={
          c.rooster
            ? 'M52 42 C50 30 58 26 62 34 C62 22 72 22 72 32 C76 22 86 26 82 38 C84 34 90 38 84 44 Z'
            : 'M56 40 C55 32 61 30 64 36 C65 28 72 29 72 36 C76 32 80 36 77 42 Z'
        }
        fill={c.comb}
      />
      {/* beak */}
      <path d="M50 52 L37 57 L50 62 Z" fill="#f2b632" />
      {/* wattle */}
      <path d="M50 62 C46 74 52 80 58 76 C61 72 58 66 55 62 Z" fill={c.comb} />
      {/* eye */}
      <circle cx="60" cy="50" r="3.4" fill="#1b1b1b" />
      <circle cx="61.2" cy="48.8" r="1.1" fill="#fff" />
    </g>
  );
}

function Egg({ cx, cy, r = 14, fill = '#efd7b3', speckle }) {
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx={r} ry={r * 1.28} fill={fill} />
      <ellipse
        cx={cx - r * 0.35}
        cy={cy - r * 0.45}
        rx={r * 0.28}
        ry={r * 0.45}
        fill="#fff"
        opacity="0.45"
      />
      {speckle && (
        <g fill={speckle} opacity="0.5">
          <circle cx={cx + r * 0.3} cy={cy + r * 0.2} r="1.2" />
          <circle cx={cx - r * 0.1} cy={cy + r * 0.6} r="1" />
          <circle cx={cx + r * 0.5} cy={cy - r * 0.4} r="0.9" />
        </g>
      )}
    </g>
  );
}

function Eggs({ dark = false }) {
  const shells = dark
    ? ['#e7c3b0', '#d9ad97', '#ecd0c0', '#dcb39d']
    : ['#f1dcbc', '#e2bd8c', '#f6e6cc', '#d9ad78'];
  return (
    <g>
      <ellipse cx="100" cy="140" rx="70" ry="8" fill="#000" opacity="0.1" />
      {/* nest */}
      <path d="M34 104 C40 140 160 140 166 104 C150 118 50 118 34 104 Z" fill="#b98a4e" />
      <g stroke="#8c6532" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.8">
        <path d="M42 112 C70 124 130 124 158 112" />
        <path d="M50 122 C80 132 120 132 150 122" />
        <path d="M60 130 C86 136 114 136 140 130" />
      </g>
      <Egg cx={70} cy={90} r={15} fill={shells[0]} speckle={dark ? null : '#a0703a'} />
      <Egg cx={100} cy={84} r={17} fill={shells[1]} speckle="#8b5a2b" />
      <Egg cx={130} cy={90} r={15} fill={shells[2]} />
      <Egg cx={86} cy={102} r={13} fill={shells[3]} />
      <Egg cx={116} cy={103} r={13} fill={shells[0]} speckle="#a0703a" />
      <path
        d="M34 104 C50 118 150 118 166 104 C164 98 36 98 34 104 Z"
        fill="#cfa266"
        opacity="0.6"
      />
    </g>
  );
}

function Cleaned({ dark = false }) {
  const meat = dark ? '#5d5361' : '#f0a38f';
  const meatShade = dark ? '#463d4b' : '#dc8670';
  const fat = dark ? '#8a7e8e' : '#f8cbb8';
  return (
    <g>
      <ellipse cx="100" cy="142" rx="74" ry="7" fill="#000" opacity="0.1" />
      {/* wooden board */}
      <rect x="22" y="70" width="156" height="66" rx="20" fill="#c98f4f" />
      <rect x="22" y="70" width="156" height="58" rx="20" fill="#dca866" />
      <g stroke="#c2884a" strokeWidth="2" strokeLinecap="round" opacity="0.7">
        <path d="M40 86 H90 M110 92 H160 M46 112 H100" />
      </g>
      <circle cx="166" cy="82" r="4" fill="#b8793a" />
      {/* drumstick */}
      <g transform="rotate(-18 72 92)">
        <path
          d="M44 92 C44 74 72 70 86 84 C92 90 92 100 86 106 C74 118 44 110 44 92 Z"
          fill={meat}
        />
        <path d="M50 100 C58 110 78 110 86 104 C76 112 56 112 50 100 Z" fill={meatShade} />
        <rect x="84" y="88" width="24" height="9" rx="4" fill="#f4ead8" />
        <circle cx="110" cy="88" r="6" fill="#f4ead8" />
        <circle cx="110" cy="98" r="6" fill="#f4ead8" />
      </g>
      {/* curry cut pieces */}
      <path
        d="M108 104 C108 92 126 88 136 96 C144 102 140 116 128 118 C116 120 108 114 108 104 Z"
        fill={meat}
      />
      <path
        d="M116 100 C122 96 130 98 132 104"
        stroke={fat}
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M140 86 C146 76 162 78 164 90 C166 100 154 106 146 102 C138 98 136 92 140 86 Z"
        fill={meatShade}
      />
      <path
        d="M62 112 C64 104 78 102 84 110 C88 118 78 124 70 122 C64 120 60 118 62 112 Z"
        fill={meat}
      />
      {/* coriander */}
      <g fill="#3d8a4a">
        <path d="M150 118 C146 108 156 104 160 112 C164 104 172 110 166 118 Z" />
        <path d="M160 122 C158 114 166 112 168 118 C172 114 178 120 172 124 Z" />
      </g>
      <path d="M158 118 L166 130" stroke="#2f6b3a" strokeWidth="2" />
      {/* lemon */}
      <circle cx="40" cy="120" r="11" fill="#f5d547" />
      <circle cx="40" cy="120" r="8" fill="#fbe98a" />
      <path
        d="M40 112 V128 M32 120 H48 M34 114 L46 126 M46 114 L34 126"
        stroke="#f5d547"
        strokeWidth="1.2"
      />
    </g>
  );
}

const BACKDROPS = {
  hen: '#f6dcb8',
  rooster: '#f6d2b8',
  kadaknath: '#e4dcef',
  eggs: '#f8e7b5',
  'dark-eggs': '#ece2f1',
  cleaned: '#f9d9cf',
  'cleaned-dark': '#e6dfe9',
};

/** Product / category illustration. `name` is the `art` field from the content files. */
export function ProductArt({ name, title, className }) {
  const fill = BACKDROPS[name] || '#f3e6cf';
  let scene;
  if (name === 'eggs') scene = <Eggs />;
  else if (name === 'dark-eggs') scene = <Eggs dark />;
  else if (name === 'cleaned') scene = <Cleaned />;
  else if (name === 'cleaned-dark') scene = <Cleaned dark />;
  else scene = <Bird kind={BIRDS[name] ? name : 'hen'} x={8} y={4} scale={0.92} />;
  return (
    <svg
      viewBox="0 0 200 160"
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <rect width="200" height="160" fill={fill} />
      <circle cx="160" cy="26" r="46" fill="#fff" opacity="0.35" />
      <circle cx="26" cy="150" r="40" fill="#fff" opacity="0.25" />
      {scene}
    </svg>
  );
}

/** Wide hero scene: hills, sun, farmhouse, fence and birds. */
export function FarmScene({ className }) {
  return (
    <svg viewBox="0 0 640 420" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fde7b8" />
          <stop offset="1" stopColor="#fbf3e3" />
        </linearGradient>
      </defs>
      <rect width="640" height="420" rx="36" fill="url(#sky)" />
      <circle cx="486" cy="112" r="58" fill="#f6b73c" />
      <circle cx="486" cy="112" r="78" fill="#f6b73c" opacity="0.18" />
      {/* clouds */}
      <g fill="#fff" opacity="0.9">
        <ellipse cx="160" cy="86" rx="46" ry="16" />
        <ellipse cx="190" cy="76" rx="30" ry="16" />
        <ellipse cx="360" cy="60" rx="34" ry="12" />
      </g>
      {/* hills */}
      <path d="M0 250 C120 190 240 200 340 236 C440 272 540 214 640 232 V420 H0 Z" fill="#9cc58a" />
      <path d="M0 290 C140 250 260 268 380 290 C480 308 560 280 640 286 V420 H0 Z" fill="#6fa463" />
      {/* field rows */}
      <g stroke="#5e9353" strokeWidth="3" strokeLinecap="round" opacity="0.6">
        <path d="M420 300 C470 296 540 292 620 296" />
        <path d="M400 318 C470 312 550 310 630 314" />
      </g>
      {/* farmhouse */}
      <g transform="translate(70 168)">
        <rect x="10" y="58" width="132" height="82" rx="4" fill="#f4e3c8" />
        <path d="M0 64 L76 8 L152 64 Z" fill="#b5502e" />
        <path d="M0 64 L76 8 L84 14 L10 70 Z" fill="#94401f" opacity="0.5" />
        <rect x="58" y="88" width="34" height="52" rx="3" fill="#7a4a2a" />
        <circle cx="86" cy="116" r="2.2" fill="#f2c14e" />
        <rect x="22" y="80" width="24" height="22" rx="3" fill="#7fb7c9" />
        <rect x="106" y="80" width="24" height="22" rx="3" fill="#7fb7c9" />
        <path
          d="M34 80 V102 M22 91 H46 M118 80 V102 M106 91 H130"
          stroke="#f4e3c8"
          strokeWidth="2"
        />
      </g>
      {/* tree */}
      <g transform="translate(250 170)">
        <rect x="22" y="50" width="12" height="72" rx="4" fill="#7a4a2a" />
        <circle cx="28" cy="40" r="38" fill="#4f8a4a" />
        <circle cx="10" cy="56" r="22" fill="#5e9b55" />
        <circle cx="48" cy="58" r="24" fill="#5e9b55" />
      </g>
      {/* fence */}
      <g fill="#e3c08d" stroke="#c89b5f" strokeWidth="2">
        <rect x="20" y="318" width="600" height="8" rx="3" />
        <rect x="20" y="340" width="600" height="8" rx="3" />
        {Array.from({ length: 13 }, (_, i) => (
          <rect key={i} x={28 + i * 48} y="304" width="12" height="58" rx="4" />
        ))}
      </g>
      {/* birds */}
      <Bird kind="rooster" x={300} y={232} scale={1.05} />
      <Bird kind="hen" x={170} y={262} scale={0.86} flip />
      <Bird kind="kadaknath" x={448} y={262} scale={0.8} />
      {/* grain */}
      <g fill="#f2c14e">
        <circle cx="300" cy="404" r="3" />
        <circle cx="318" cy="398" r="2.5" />
        <circle cx="286" cy="396" r="2.2" />
        <circle cx="440" cy="404" r="2.6" />
        <circle cx="458" cy="400" r="2.2" />
      </g>
    </svg>
  );
}

export function LogoMark({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <circle cx="24" cy="24" r="24" fill="#2f6b3a" />
      <path d="M8 34 C14 28 34 28 40 34 V40 H8 Z" fill="#f6b73c" opacity="0.9" />
      <path d="M17 30 C15 22 20 17 26 19 C32 21 36 26 34 31 C32 35 20 36 17 30 Z" fill="#fbf3e3" />
      <circle cx="19" cy="17" r="5.5" fill="#fbf3e3" />
      <path d="M15 12 C15 9 18 8 19 11 C20 8 23 9 22 12 Z" fill="#e2553f" />
      <path d="M14 17 L10 18.5 L14 20 Z" fill="#f6b73c" />
      <path d="M14.5 20 C13.5 23 15 24.5 16.5 23.5 Z" fill="#e2553f" />
      <circle cx="18" cy="16" r="1.1" fill="#1b1b1b" />
      <path d="M30 22 C33 17 37 16 38 18 C36 20 34 23 33 27 Z" fill="#fbf3e3" />
    </svg>
  );
}

/** Clay handi of curry on a wood fire, with steam and spices. Used for events and catering. */
export function CookingPot({ className }) {
  return (
    <svg viewBox="0 0 320 240" className={className} aria-hidden="true" focusable="false">
      <rect width="320" height="240" rx="28" fill="#fbe3c4" />
      <circle cx="262" cy="46" r="70" fill="#fff" opacity="0.3" />
      <circle cx="40" cy="214" r="60" fill="#fff" opacity="0.25" />
      {/* steam */}
      <g fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.85">
        <path className="steam" d="M134 70 C124 56 144 46 134 30" />
        <path className="steam steam--2" d="M162 64 C152 48 172 38 162 20" />
        <path className="steam steam--3" d="M190 70 C180 56 200 46 190 30" />
      </g>
      {/* fire */}
      <ellipse cx="162" cy="214" rx="92" ry="10" fill="#000" opacity="0.12" />
      <g>
        <rect
          x="96"
          y="196"
          width="132"
          height="12"
          rx="6"
          fill="#7a4a2a"
          transform="rotate(-6 162 202)"
        />
        <rect
          x="96"
          y="196"
          width="132"
          height="12"
          rx="6"
          fill="#8d5733"
          transform="rotate(6 162 202)"
        />
        <path d="M128 198 C124 182 136 176 138 164 C146 176 150 186 146 198 Z" fill="#f08a24" />
        <path d="M156 198 C150 178 164 170 164 154 C176 170 180 184 172 198 Z" fill="#f6b73c" />
        <path d="M184 198 C180 184 190 178 192 168 C200 180 202 190 198 198 Z" fill="#f08a24" />
      </g>
      {/* stones */}
      <ellipse cx="102" cy="186" rx="16" ry="12" fill="#9b8f84" />
      <ellipse cx="222" cy="186" rx="16" ry="12" fill="#8a7f75" />
      {/* handi */}
      <path
        d="M98 96 C84 118 86 160 112 176 C140 192 184 192 212 176 C238 160 240 118 226 96 Z"
        fill="#b5502e"
      />
      <path
        d="M212 176 C238 160 240 118 226 96 L214 96 C224 122 222 156 200 172 Z"
        fill="#94401f"
        opacity="0.6"
      />
      <path
        d="M112 132 C150 144 176 144 212 132"
        stroke="#f6b73c"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
      />
      <g fill="#f6b73c">
        <circle cx="132" cy="150" r="3" />
        <circle cx="162" cy="154" r="3" />
        <circle cx="192" cy="150" r="3" />
      </g>
      {/* rim and curry */}
      <ellipse cx="162" cy="96" rx="70" ry="16" fill="#94401f" />
      <ellipse cx="162" cy="94" rx="62" ry="12" fill="#c2491d" />
      <ellipse cx="150" cy="92" rx="22" ry="5" fill="#e0662c" opacity="0.8" />
      {/* drumstick in the curry */}
      <g transform="rotate(-28 176 86)">
        <path
          d="M156 90 C156 78 176 76 184 86 C188 92 184 98 176 98 C166 100 156 98 156 90 Z"
          fill="#8a3a1c"
        />
        <rect x="182" y="84" width="18" height="7" rx="3" fill="#f4ead8" />
        <circle cx="202" cy="84" r="5" fill="#f4ead8" />
        <circle cx="202" cy="92" r="5" fill="#f4ead8" />
      </g>
      <g fill="#3d8a4a">
        <path d="M130 90 C126 82 134 80 136 86 C140 80 146 84 142 90 Z" />
        <path d="M188 98 C186 92 192 90 194 94 C198 90 202 96 198 100 Z" />
      </g>
      {/* chillies and spice bowl */}
      <g transform="translate(244 150)">
        <path d="M0 30 C10 10 30 6 44 12 C34 16 20 22 8 36 Z" fill="#d63a2f" />
        <path
          d="M44 12 C48 8 52 8 54 4"
          stroke="#3d8a4a"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
        <path d="M6 46 C18 30 36 28 48 34 C38 38 24 42 12 52 Z" fill="#c22a22" />
      </g>
      <g transform="translate(26 150)">
        <path d="M0 18 C4 42 56 42 60 18 Z" fill="#e7c08a" />
        <ellipse cx="30" cy="18" rx="30" ry="8" fill="#d8a85e" />
        <ellipse cx="30" cy="15" rx="22" ry="5" fill="#e3a21a" />
      </g>
    </svg>
  );
}
