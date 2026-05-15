import { useEffect, useRef, type ReactNode } from 'react';
import { gsap } from 'gsap';

type Props = {
  children: ReactNode;
  /** ルートが切り替わったかどうかを判定するためのキー (通常 location.pathname) */
  routeKey: string;
};

/**
 * ルート変更時に GSAP timeline で fade-in を再生するラッパー。
 *
 * 過剰演出を避けるため duration は 0.4s で固定し、
 * Apple 風ミニマルな所作 (透明 + わずかな縦オフセット) のみを行う。
 */
export function PageTransition({ children, routeKey }: Props): JSX.Element {
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  // routeKey 変化時に enter アニメーションを再生する
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const tl = gsap.timeline();
    tl.fromTo(
      el,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }
    );

    return () => {
      tl.kill();
    };
  }, [routeKey]);

  return (
    <div ref={wrapperRef} className="page-transition" key={routeKey}>
      {children}
    </div>
  );
}
