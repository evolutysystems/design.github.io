import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { BottomMenu } from '../components/common/BottomMenu';
import { PageTransition } from '../components/common/PageTransition';
import { Home } from '../pages/home/Home';
import { Motorsport } from '../pages/motorsport/Motorsport';
import { Dev } from '../pages/dev/Dev';
import { Streamer } from '../pages/streamer/Streamer';

/**
 * BrowserRouter 配下で location を取得し、
 * PageTransition と BottomMenu に同じパス情報を渡すための内部シェル。
 */
function RoutedShell(): JSX.Element {
  const location = useLocation();

  return (
    <>
      <PageTransition routeKey={location.pathname}>
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/motorsport" element={<Motorsport />} />
          <Route path="/dev" element={<Dev />} />
          <Route path="/streamer" element={<Streamer />} />
        </Routes>
      </PageTransition>
      <BottomMenu currentPath={location.pathname} />
    </>
  );
}

/**
 * アプリ全体のルーティング (4 ページ + 共通下部メニュー) を束ねるルート。
 */
export function AppRouter(): JSX.Element {
  return (
    <BrowserRouter>
      <RoutedShell />
    </BrowserRouter>
  );
}
