import { useEffect, useRef, useState } from 'react';

export type ScrollProgress = {
  /** 現在のスクロール量 (px) */
  scrollY: number;
  /** スクロール進捗 0..1 */
  progress: number;
};

/**
 * スクロール量と進捗 (0〜1) を返すフック。
 *
 * scroll イベントは高頻度に発火するため、requestAnimationFrame で
 * 間引きながら state を更新する。内部値は useRef にも保持し、
 * 連続 dispatch を抑えて再レンダリングを最小化する。
 */
export function useScrollProgress(): ScrollProgress {
  const [state, setState] = useState<ScrollProgress>({ scrollY: 0, progress: 0 });
  const rafIdRef = useRef<number | null>(null);
  const latestRef = useRef<ScrollProgress>({ scrollY: 0, progress: 0 });

  useEffect(() => {
    // 現在のスクロール位置と進捗を計算する内部関数
    const compute = (): ScrollProgress => {
      const scrollY = window.scrollY;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = Math.min(1, Math.max(0, scrollY / maxScroll));
      return { scrollY, progress };
    };

    // rAF を 1 本だけ予約することで scroll の連打を吸収する
    const handleScroll = (): void => {
      if (rafIdRef.current !== null) return;
      rafIdRef.current = window.requestAnimationFrame(() => {
        rafIdRef.current = null;
        const next = compute();
        // 直前値と変化が無ければ setState をスキップ
        if (
          next.scrollY === latestRef.current.scrollY &&
          next.progress === latestRef.current.progress
        ) {
          return;
        }
        latestRef.current = next;
        setState(next);
      });
    };

    // 初期値を一度反映
    const initial = compute();
    latestRef.current = initial;
    setState(initial);

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, []);

  return state;
}
