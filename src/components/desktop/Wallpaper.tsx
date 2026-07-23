export function Wallpaper() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10"
      style={{
        backgroundColor: "#0d1117",
        backgroundImage:
          "radial-gradient(circle at 20% 15%, rgba(34,211,238,0.08), transparent 45%), " +
          "radial-gradient(circle at 80% 85%, rgba(99,102,241,0.10), transparent 45%), " +
          "linear-gradient(135deg, #0d1117 0%, #14162a 45%, #1a1a2e 100%), " +
          "repeating-linear-gradient(135deg, rgba(34,211,238,0.03) 0px, rgba(34,211,238,0.03) 1px, transparent 1px, transparent 28px)",
      }}
    />
  );
}
