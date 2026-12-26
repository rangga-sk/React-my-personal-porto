import { StackIconPath } from './StackIconPath';
import { findIcon } from '../../lib/stack';
import { C, NEON, NIGHT } from '../../world/palette';

// Versi 2D dari dunia yang sama: tampak samping, warna solid, berdiri di atas garis y = 480.

const range = (count) => Array.from({ length: count }, (_, i) => i);

function Scene({ children }) {
  return (
    <svg viewBox="0 0 640 480" className="flat" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}

function Wheel({ x, r = 17 }) {
  return (
    <g>
      <circle cx={x} cy={480 - r} r={r} fill={C.navy} />
      <circle cx={x} cy={480 - r} r={r * 0.45} fill={C.stone} />
    </g>
  );
}

function Truck({ x }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <g className="flat__truck">
        <rect x="0" y="448" width="262" height="12" fill={C.navy} />
        <rect x="0" y="346" width="180" height="102" fill={C.white} />
        <rect x="0" y="392" width="180" height="30" fill={C.blue} />
        <rect x="0" y="384" width="180" height="8" fill={C.yellow} />
        <rect x="0" y="340" width="180" height="6" fill={C.stone} />
        <path d="M190 370h44l24 40v44h-68z" fill={C.yellow} />
        <path d="M204 380h25l16 28h-41z" fill={C.navy} />
        <rect x="250" y="424" width="8" height="12" fill={C.white} />
        <rect x="194" y="352" width="38" height="18" fill={C.white} />
        <Wheel x={36} />
        <Wheel x={76} />
        <Wheel x={222} />
      </g>
    </g>
  );
}

function Tree({ x, size = 1, color = C.leaf }) {
  return (
    <g transform={`translate(${x} 480) scale(${size})`}>
      <rect x="-5" y="-60" width="10" height="60" fill={C.kraftDark} />
      <circle cx="0" cy="-86" r="38" fill={color} />
      <circle cx="20" cy="-120" r="24" fill={color} />
    </g>
  );
}

function Person({ x, y = 480, shirt, helmet }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-9" y="-26" width="18" height="26" fill={C.navy} />
      <rect x="-13" y="-62" width="26" height="38" rx="4" fill={shirt} />
      <circle cx="0" cy="-74" r="11" fill={C.skin} />
      <path d="M-12 -76a12 12 0 0 1 24 0z" fill={helmet ?? C.navy} />
    </g>
  );
}

function Parcel({ x, y = 480, size = 40 }) {
  return (
    <g>
      <rect x={x} y={y - size} width={size} height={size} fill={C.kraft} />
      <rect x={x + size * 0.4} y={y - size} width={size * 0.2} height={size} fill={C.white} />
    </g>
  );
}

export function FlatWarehouse() {
  return (
    <Scene>
      <rect x="60" y="150" width="520" height="330" fill={C.blue} />
      <rect x="44" y="126" width="552" height="26" fill={C.white} />
      <rect x="60" y="458" width="520" height="22" fill={C.navy} />
      {range(5).map((i) => (
        <rect key={i} x={90 + i * 100} y="108" width="60" height="18" fill={C.stone} />
      ))}
      {[96, 260, 424].map((x, i) => (
        <g key={x}>
          <rect x={x - 10} y="250" width="140" height="230" fill={C.white} />
          <rect x={x} y="262" width="120" height="218" fill={i === 1 ? C.navy : C.stone} />
          {i !== 1 && range(8).map((k) => <rect key={k} x={x} y={284 + k * 24} width="120" height="4" fill={C.white} />)}
          <rect x={x - 18} y="226" width="156" height="22" fill={C.yellow} />
        </g>
      ))}
      <Parcel x={276} size={52} />
      <Parcel x={332} size={40} />
      <Parcel x={284} y={428} size={36} />
      <Person x={600} shirt={C.coral} helmet={C.white} />
      <Truck x={330} />
      <Parcel x={6} size={44} />
      <Parcel x={14} y={436} size={32} />
    </Scene>
  );
}

export function FlatHighway() {
  return (
    <Scene>
      {[[20, 150, 70], [470, 120, 110], [560, 170, 80]].map(([x, h, w]) => (
        <rect key={x} x={x} y={480 - h} width={w} height={h} fill="#3a72ff" />
      ))}
      <Tree x={70} color={C.sky} size={1.1} />
      <Tree x={590} color={C.white} size={0.9} />
      <rect x="140" y="90" width="12" height="390" fill={C.stone} />
      <rect x="488" y="90" width="12" height="390" fill={C.stone} />
      <rect x="140" y="110" width="360" height="10" fill={C.stone} />
      <rect x="170" y="80" width="300" height="130" fill={C.white} />
      <rect x="180" y="90" width="280" height="110" fill={C.yellow} />
      <path d="M214 134h130v-26l54 37-54 37v-26H214z" fill={C.navy} />
      <rect x="0" y="446" width="640" height="8" fill={C.white} />
      {range(11).map((i) => (
        <rect key={i} x={10 + i * 62} y="446" width="6" height="34" fill={C.stone} />
      ))}
      <Truck x={190} />
    </Scene>
  );
}

export function FlatHub({ stack }) {
  const styles = [
    [C.white, C.navy],
    [C.yellow, C.navy],
    [C.blue, C.white],
    [C.sky, C.navy],
  ];
  // Piramida paket: satu kotak satu teknologi.
  const rows = [6, 5, 4, 3];
  const size = 84;
  const cells = rows.flatMap((count, row) =>
    range(count).map((i) => ({ x: 320 - (count * (size + 4)) / 2 + i * (size + 4), y: 400 - (row + 1) * (size + 4), row, i })),
  );
  return (
    <Scene>
      <rect x="20" y="400" width="600" height="22" fill={C.blue} />
      {range(6).map((i) => (
        <rect key={i} x={44 + i * 106} y="422" width="14" height="58" fill={C.stone} />
      ))}
      {cells.slice(0, Math.max(stack.length, 6)).map(({ x, y, row, i }, k) => {
        const [background, ink] = styles[(i + row * 2) % styles.length];
        return (
          <g key={k}>
            <rect x={x} y={y} width={size} height={size} fill={background} />
            <StackIconPath icon={stack[k % stack.length]} x={x + 20} y={y + 20} size={44} color={ink} />
          </g>
        );
      })}
    </Scene>
  );
}

// Garis neon: satu garis terang di atas garis lebar yang transparan.
function Neon({ d, color }) {
  return (
    <g fill="none" stroke={color} strokeLinejoin="round" strokeLinecap="round">
      <path d={d} strokeWidth="14" opacity="0.22" />
      <path d={d} strokeWidth="4" />
    </g>
  );
}

function NightWindows({ x, y, columns, rows, seed }) {
  return range(columns * rows).map((i) => (
    <rect
      key={i}
      x={x + (i % columns) * 36}
      y={y + Math.floor(i / columns) * 38}
      width="22"
      height="22"
      rx="3"
      fill={(i * 7 + seed) % 5 < 2 ? NIGHT.lit : NIGHT.glass}
    />
  ));
}

export function FlatBuilding({ project, index }) {
  const neon = NEON[index % NEON.length];
  const wall = index % 2 ? NIGHT.wallAlt : C.blue;
  const icons = project.stack.map(findIcon).filter(Boolean).slice(0, 4);
  return (
    <Scene>
      <rect x="20" y="230" width="96" height="250" fill={NIGHT.wall} />
      <NightWindows x={38} y={252} columns={2} rows={5} seed={index} />
      <rect x="528" y="170" width="96" height="310" fill={NIGHT.wall} />
      <NightWindows x={546} y={192} columns={2} rows={6} seed={index + 2} />
      <rect x="120" y="60" width="400" height="420" fill={wall} />
      <rect x="180" y="24" width="80" height="36" fill={NIGHT.wall} />
      <NightWindows x={148} y={80} columns={10} rows={1} seed={index + 1} />
      <Neon color={neon} d="M120 480V60h400v420" />
      <rect x="140" y="126" width="360" height="204" rx="8" fill={C.navy} />
      {project.cover && (
        <image href={project.cover} x="148" y="134" width="344" height="188" preserveAspectRatio="xMidYMin slice" />
      )}
      <Neon color={neon} d="M140 126h360v204H140z" />
      <rect x="150" y="372" width="340" height="108" fill={NIGHT.wall} />
      <Neon color={neon} d="M126 360h388" />
      {icons.map((icon, i) => {
        const x = 320 - (icons.length * 80) / 2 + i * 80 + 5;
        return (
          <g key={icon.id}>
            <rect x={x} y="408" width="70" height="72" rx="10" fill={i % 2 ? C.white : C.yellow} />
            <StackIconPath icon={icon} x={x + 16} y={425} size={38} color={C.navy} />
          </g>
        );
      })}
      <Tree x={66} size={0.9} />
      <Person x={572} shirt={C.yellow} helmet={C.white} />
    </Scene>
  );
}

export function FlatCustomer() {
  return (
    <Scene>
      <Tree x={60} size={1.5} />
      <Tree x={600} size={1.2} />
      <rect x="430" y="150" width="44" height="100" fill={C.coral} />
      <path d="M170 250L340 130l170 120z" fill={C.blue} />
      <rect x="194" y="250" width="292" height="230" fill={C.white} />
      <rect x="304" y="330" width="80" height="150" fill={C.yellow} />
      <circle cx="370" cy="408" r="5" fill={C.white} />
      {[214, 400].map((x) => (
        <g key={x}>
          <rect x={x} y="290" width="70" height="70" fill={C.navy} />
          <rect x={x + 33} y="290" width="4" height="70" fill={C.white} />
          <rect x={x} y="323" width="70" height="4" fill={C.white} />
          <rect x={x - 5} y="360" width="80" height="14" fill={C.kraft} />
        </g>
      ))}
      <g className="flat__pin">
        <path d="M340 122c-34-42-44-58-44-78a44 44 0 0 1 88 0c0 20-10 36-44 78z" fill={C.coral} />
        <circle cx="340" cy="44" r="18" fill={C.white} />
      </g>
      <Person x={352} shirt={C.blue} />
      <Parcel x={290} y={450} size={30} />
      <Person x={276} shirt={C.yellow} helmet={C.blue} />
      <g>
        <Wheel x={120} r={20} />
        <Wheel x={206} r={20} />
        <path d="M112 452h70l14-44h12l10 56h-20l-8-6h-40l-10 8h-28z" fill={C.blue} />
        <rect x="100" y="398" width="54" height="50" fill={C.yellow} />
        <rect x="190" y="400" width="26" height="8" fill={C.navy} />
      </g>
    </Scene>
  );
}
