export function LumoMark({ size = 28 }: { size?: number }) {
  return <span className="lumo-mark" style={{ width: size, height: size }} aria-hidden="true" />;
}
