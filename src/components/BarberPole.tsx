export function BarberPole({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`barber-pole h-2 w-full overflow-hidden ${className}`}
    />
  );
}
