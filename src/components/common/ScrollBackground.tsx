import { useEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useScrollProgress } from '../../hooks/useScrollProgress';
import { useImagePreloader } from '../../hooks/useImagePreloader';

export type ScrollBackgroundPage = 'home' | 'motorsport' | 'dev' | 'streamer';

type Props = {
  page: ScrollBackgroundPage;
  /** index 切替の閾値となるスクロール量 (px)。既定 100px。 */
  scrollPerFrame?: number;
};

/**
 * /assets/{page}/img 配下の {page}_{n}.png を Vite に解決させる。
 * import.meta.glob は静的解析が必要なため、汎用パターンで一括取得する。
 */
const imageModules = import.meta.glob<{ default: string }>(
  '../../assets/*/img/*.png',
  { eager: true }
);

/**
 * 指定された page の画像 URL を index 昇順で取得する。
 * 例: home_1.png → home_2.png → ... → home_N.png
 */
const resolveImageUrls = (page: ScrollBackgroundPage): string[] => {
  const prefix = `../../assets/${page}/img/${page}_`;
  const entries: Array<[number, string]> = [];

  for (const key of Object.keys(imageModules)) {
    if (!key.startsWith(prefix)) continue;
    const match = key.slice(prefix.length).match(/^(\d+)\.png$/);
    if (!match) continue;
    const idx = Number(match[1]);
    const mod = imageModules[key];
    if (mod) entries.push([idx, mod.default]);
  }

  entries.sort((a, b) => a[0] - b[0]);
  return entries.map(([, url]) => url);
};

/**
 * スクロール量に応じて 1 フレームずつ背景画像を crossfade で切り替える背景レイヤ。
 *
 * - 動画的な高速連続切替は禁止のため、scrollPerFrame px ごとに 1 index 進める。
 * - 切替時のみ GSAP の crossfade (0.4s) を再生する。
 * - 画像のプリロードは useImagePreloader へ委譲する。
 */
export function ScrollBackground({ page, scrollPerFrame = 100 }: Props): JSX.Element {
  const urls = useMemo(() => resolveImageUrls(page), [page]);
  const { loaded } = useImagePreloader(urls);
  const { scrollY } = useScrollProgress();

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const layerARef = useRef<HTMLDivElement | null>(null);
  const layerBRef = useRef<HTMLDivElement | null>(null);
  // 現在表示中レイヤが A かどうか
  const showARef = useRef<boolean>(true);

  // スクロール量から現在の画像 index を算出する
  useEffect(() => {
    if (urls.length === 0) return;
    const next = Math.min(
      urls.length - 1,
      Math.max(0, Math.floor(scrollY / scrollPerFrame))
    );
    setActiveIndex((prev) => (prev === next ? prev : next));
  }, [scrollY, urls.length, scrollPerFrame]);

  // index 変化時に裏レイヤへ次画像を割り当て、GSAP で crossfade する
  useEffect(() => {
    if (!loaded || urls.length === 0) return;
    const showA = showARef.current;
    const incoming = showA ? layerBRef.current : layerARef.current;
    const outgoing = showA ? layerARef.current : layerBRef.current;
    if (!incoming || !outgoing) return;

    incoming.style.backgroundImage = `url("${urls[activeIndex]}")`;

    const tl = gsap.timeline();
    tl.to(incoming, { opacity: 1, duration: 0.4, ease: 'power2.out' }, 0);
    tl.to(outgoing, { opacity: 0, duration: 0.4, ease: 'power2.out' }, 0);

    showARef.current = !showA;

    return () => {
      tl.kill();
    };
  }, [activeIndex, loaded, urls]);

  // 初回マウント時、layer A に 1 枚目の画像をセットしておく
  useEffect(() => {
    if (!loaded || urls.length === 0) return;
    if (layerARef.current && !layerARef.current.style.backgroundImage) {
      layerARef.current.style.backgroundImage = `url("${urls[0]}")`;
    }
  }, [loaded, urls]);

  return (
    <div className="scroll-background" aria-hidden="true">
      <div ref={layerARef} className="scroll-background__layer scroll-background__layer--a" />
      <div ref={layerBRef} className="scroll-background__layer scroll-background__layer--b" />
      <div className="scroll-background__veil" />
    </div>
  );
}
