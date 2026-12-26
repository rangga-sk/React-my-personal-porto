// Glyph stack yang digambar di dalam SVG lain.
export function StackIconPath({ icon, x, y, size, color }) {
  return <path d={icon.path} fill={color} transform={`translate(${x} ${y}) scale(${size / 24})`} />;
}
