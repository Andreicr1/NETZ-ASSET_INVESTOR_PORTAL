/**
 * @figmaAssetKey b6d2c7dfb2ba1ff091e12f804e4bbfafdea177b8
 */
function Rectangle1({ className }: { className?: string }) {
  return (
    <div className={className}>
      <div className="absolute bg-[#154a84] inset-0" />
    </div>
  );
}

export default function Rectangle2() {
  return <Rectangle1 className="relative size-full" />;
}