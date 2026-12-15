import { AnimatePresence, motion } from 'framer-motion';
import { AppProvider, useApp } from './state/AppState';
import { PlayerProvider } from './state/Player';
import { Sidebar, TabBar, NowPlayingRail, MiniPlayer, Toasts } from './components/shell';
import { PersonSheet } from './components/PersonSheet';
import { DedicateModal } from './components/DedicateModal';
import { WindowNoteModal } from './components/WindowNoteModal';
import Home from './screens/Home';
import Nearby from './screens/Nearby';
import Board from './screens/Board';
import Chats from './screens/Chats';
import Music from './screens/Music';
import Me from './screens/Me';
import Onboarding from './screens/Onboarding';
import './App.css';

function MainApp() {
  const { state } = useApp();

  if (!state.me) {
    return (
      <div className="app-root">
        <Onboarding />
      </div>
    );
  }

  const renderScreen = () => {
    switch (state.view) {
      case 'home':
        return <Home key="home" />;
      case 'nearby':
        return <Nearby key="nearby" />;
      case 'board':
      case 'route':
        return <Board key="board" />;
      case 'chats':
        return <Chats key="chats" />;
      case 'music':
        return <Music key="music" />;
      case 'me':
        return <Me key="me" />;
      default:
        return <Home key="home" />;
    }
  };

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="main-content" id="main-content">
        <AnimatePresence mode="wait">
          <motion.div
            key={state.view}
            className="screen-container"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            {renderScreen()}
          </motion.div>
        </AnimatePresence>
      </main>

      <NowPlayingRail />
      <MiniPlayer />
      <TabBar />

      <PersonSheet />
      <DedicateModal />
      <WindowNoteModal />
      <Toasts />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <PlayerProvider>
        <MainApp />
      </PlayerProvider>
    </AppProvider>
  );
}
