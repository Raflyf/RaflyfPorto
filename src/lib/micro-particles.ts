/**
 * Lightweight GPU-only particle burst feedback on deliberate user actions
 * (copy, select, form submit). Zero idle timers, auto-removes every spark on finish.
 */
export function spawnMicroParticles(origin: HTMLElement | { x: number; y: number } | null | undefined, accentOnly = false): void {
  if (typeof window === 'undefined' || typeof document === 'undefined' || !origin) return;

  let x = 0;
  let y = 0;
  if ('getBoundingClientRect' in origin) {
    const rect = origin.getBoundingClientRect();
    x = rect.left + rect.width / 2;
    y = rect.top + rect.height / 2;
  } else {
    x = origin.x;
    y = origin.y;
  }

  if (!Number.isFinite(x) || !Number.isFinite(y)) return;

  const isDark = document.documentElement.classList.contains('dark');
  const palette = accentOnly
    ? isDark
      ? ['#d97757', '#e6957a', '#f3b5a0']
      : ['#b84d2b', '#d97757', '#7b2f16']
    : isDark
      ? ['#d97757', '#e6957a', '#a3b18a', '#ece7dd']
      : ['#b84d2b', '#4a5d3b', '#161412', '#d97757'];

  const count = 8;
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
    const distance = 22 + Math.random() * 22;
    const tx = Math.cos(angle) * distance;
    const ty = Math.sin(angle) * distance - 8;
    const size = i % 2 === 0 ? 5 : 4;

    const spark = document.createElement('span');
    spark.setAttribute('aria-hidden', 'true');
    spark.style.position = 'fixed';
    spark.style.left = `${x.toFixed(1)}px`;
    spark.style.top = `${y.toFixed(1)}px`;
    spark.style.width = `${size}px`;
    spark.style.height = `${size}px`;
    spark.style.borderRadius = i % 3 === 0 ? '2px' : '9999px';
    spark.style.backgroundColor = palette[i % palette.length];
    spark.style.pointerEvents = 'none';
    spark.style.zIndex = '9999';
    spark.style.transform = 'translate3d(-50%, -50%, 0) scale(1)';

    document.body.appendChild(spark);

    if (typeof spark.animate === 'function') {
      const anim = spark.animate(
        [
          { transform: 'translate3d(-50%, -50%, 0) scale(0.9)', opacity: 1 },
          {
            transform: `translate3d(calc(-50% + ${tx.toFixed(1)}px), calc(-50% + ${ty.toFixed(1)}px), 0) scale(0.25)`,
            opacity: 0,
          },
        ],
        {
          duration: 460 + (i % 3) * 55,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'forwards',
        },
      );
      anim.onfinish = () => spark.remove();
    } else {
      window.setTimeout(() => spark.remove(), 450);
    }
  }
}
