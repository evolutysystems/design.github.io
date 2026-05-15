import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

export type PageKey = 'home' | 'motorsport' | 'dev' | 'streamer';

type PageContextValue = {
  /** 現在のページキー */
  currentPage: PageKey;
  /** ページキーを更新する setter */
  setCurrentPage: (page: PageKey) => void;
};

const PageContext = createContext<PageContextValue | null>(null);

type ProviderProps = {
  children: ReactNode;
  initialPage?: PageKey;
};

/**
 * 現在表示中のページキーをアプリ全体で共有するための Provider。
 * 必要になった場合のみ App.tsx で BrowserRouter の外側にラップする。
 */
export function PageProvider({ children, initialPage = 'home' }: ProviderProps): JSX.Element {
  const [currentPage, setCurrentPage] = useState<PageKey>(initialPage);

  // value の参照を安定させ、無駄な再レンダリングを防ぐ
  const value = useMemo<PageContextValue>(
    () => ({ currentPage, setCurrentPage }),
    [currentPage]
  );

  return <PageContext.Provider value={value}>{children}</PageContext.Provider>;
}

/**
 * PageContext を参照するフック。
 * Provider 外で呼ばれた場合は明確なエラーで通知する。
 */
export function usePageContext(): PageContextValue {
  const ctx = useContext(PageContext);
  if (ctx === null) {
    throw new Error('usePageContext must be used within a PageProvider');
  }
  return ctx;
}
