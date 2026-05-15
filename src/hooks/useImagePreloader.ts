import { useEffect, useState } from 'react';

export type PreloadState = {
  /** 全画像のロードが完了したかどうか */
  loaded: boolean;
  /** ロード進捗 0..1 */
  progress: number;
  /** ロード済みの HTMLImageElement (loaded=true 後に有効) */
  images: HTMLImageElement[];
};

/**
 * 指定された URL 一覧の画像を並列でプリロードするフック。
 *
 * - 各画像は onload / onerror いずれでも完了カウントを進める
 *   (1 枚の失敗で全体停止しないため)。
 * - urls の中身が変わった場合のみ再ロードを行う。
 *   配列参照ではなく内容で比較したいので、結合文字列を依存値として用いる。
 */
export function useImagePreloader(urls: readonly string[]): PreloadState {
  const [state, setState] = useState<PreloadState>({
    loaded: urls.length === 0,
    progress: urls.length === 0 ? 1 : 0,
    images: [],
  });

  // 配列内容ベースの依存キー
  const depsKey = urls.join('|');

  useEffect(() => {
    if (urls.length === 0) {
      setState({ loaded: true, progress: 1, images: [] });
      return;
    }

    let cancelled = false;
    let completed = 0;
    const total = urls.length;
    const images: HTMLImageElement[] = new Array(total);

    setState({ loaded: false, progress: 0, images: [] });

    urls.forEach((url, index) => {
      const img = new Image();
      // ロード成否いずれでも進捗を更新する共通ハンドラ
      const onSettled = (): void => {
        if (cancelled) return;
        completed += 1;
        setState((prev) => ({
          loaded: completed === total,
          progress: completed / total,
          images: completed === total ? images : prev.images,
        }));
      };
      img.onload = onSettled;
      img.onerror = onSettled;
      img.src = url;
      images[index] = img;
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [depsKey]);

  return state;
}
