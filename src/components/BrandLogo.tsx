
export function BrandLogo({ size = 32 }: { size?: number }) {
  return (
    <span
      className="relative inline-block shrink-0 overflow-hidden"
      style={{ width: size, height: size }}
    >
      <img
        src="/preppilot-logo.png"
        alt="PrepPilot AI Logo"
        className="absolute max-w-none"
        style={{
          width: size * 1.67,
          height: 'auto',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
        }}
      />
    </span>
  );
}
