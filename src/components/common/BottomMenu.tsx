import { useEffect, useRef, type ReactElement } from 'react';
import { useNavigate } from 'react-router-dom';
import { gsap } from 'gsap';

type Props = {
  /** 現在のパス。アクティブ判定に用いる。 */
  currentPath: string;
};

type MenuItem = {
  path: string;
  label: string;
  icon: ReactElement;
};

/** ホーム (家のアイコン) */
const HomeIcon = (
  <svg
    viewBox="0 0 24 24"
    width="22"
    height="22"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 11l9-8 9 8" />
    <path d="M5 10v10h14V10" />
  </svg>
);

/** モータースポーツ (車のアイコン) */
const CarIcon = (
  <svg
    viewBox="0 0 24 24"
    width="22"
    height="22"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 13l2-5h14l2 5" />
    <path d="M3 13v5h18v-5" />
    <circle cx="7" cy="18" r="1.6" />
    <circle cx="17" cy="18" r="1.6" />
  </svg>
);

/** 開発 (</> アイコン) */
const CodeIcon = (
  <svg
    viewBox="0 0 24 24"
    width="22"
    height="22"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="8 7 3 12 8 17" />
    <polyline points="16 7 21 12 16 17" />
  </svg>
);

/** 配信 (カメラのアイコン) */
const CameraIcon = (
  <svg
    viewBox="0 0 24 24"
    width="22"
    height="22"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="3" y="7" width="14" height="10" rx="2" />
    <path d="M17 11l4-2v6l-4-2z" />
  </svg>
);

const MENU_ITEMS: readonly MenuItem[] = [
  { path: '/',           label: 'home',       icon: HomeIcon },
  { path: '/motorsport', label: 'motorsport', icon: CarIcon },
  { path: '/dev',        label: 'dev',        icon: CodeIcon },
  { path: '/streamer',   label: 'streamer',   icon: CameraIcon },
];

/**
 * 全ページ共通の下部メニュー。
 *
 * - 半透明 + ガラスモーフィズム + 両端半円のシェイプ (CSS 側で定義)。
 * - 各アイコンは背景から浮き出る陰影を持つ。
 * - hover 時は GSAP で微小スケール (1.0 → 1.12) を与える。
 * - 押下で React Router の useNavigate により該当ページへ遷移する。
 */
export function BottomMenu({ currentPath }: Props): JSX.Element {
  const navigate = useNavigate();
  const buttonsRef = useRef<Array<HTMLButtonElement | null>>([]);

  // 各ボタンに対し hover 時のスケールアニメーションをアタッチ
  useEffect(() => {
    const cleanups: Array<() => void> = [];

    buttonsRef.current.forEach((btn) => {
      if (!btn) return;
      const onEnter = (): void => {
        gsap.to(btn, { scale: 1.12, duration: 0.25, ease: 'power2.out' });
      };
      const onLeave = (): void => {
        gsap.to(btn, { scale: 1.0, duration: 0.25, ease: 'power2.out' });
      };
      btn.addEventListener('mouseenter', onEnter);
      btn.addEventListener('mouseleave', onLeave);
      cleanups.push(() => {
        btn.removeEventListener('mouseenter', onEnter);
        btn.removeEventListener('mouseleave', onLeave);
      });
    });

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, []);

  // 同一ページへの遷移を抑止しつつナビゲートする
  const handleClick = (path: string): void => {
    if (path === currentPath) return;
    navigate(path);
  };

  return (
    <nav className="bottom-menu-wrap" aria-label="Primary">
      <div className="bottom-menu">
        {MENU_ITEMS.map((item, i) => {
          const isActive = item.path === currentPath;
          return (
            <button
              key={item.path}
              ref={(el) => {
                buttonsRef.current[i] = el;
              }}
              type="button"
              className={`menu-icon${isActive ? ' is-active' : ''}`}
              title={item.label}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => handleClick(item.path)}
            >
              {item.icon}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
