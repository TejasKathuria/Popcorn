import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PopcornProvider, usePopcorn } from './context/PopcornContext';
import { Sidebar } from './components/Sidebar';
import { TheatreCurtains } from './components/TheatreCurtains';
import { AuthScreen } from './components/AuthScreen';
import { ServiceOnboarding } from './components/ServiceOnboarding';
import { MediaDetailModal } from './components/MediaDetailModal';
import { HomeFeed } from './views/HomeFeed';
import { LibraryView } from './views/LibraryView';
import { FriendsView } from './views/FriendsView';
import { SearchAgentView } from './views/SearchAgentView';

const PopcornShell: React.FC = () => {
  const {
    activeView,
    toastMessage,
    needsServiceOnboarding,
    selectedMedia,
    selectedMediaOrigin,
    setSelectedMedia,
  } = usePopcorn();

  if (needsServiceOnboarding) {
    return <ServiceOnboarding />;
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row p-gutter-lg gap-gutter-lg">
      <Sidebar />

      <main className="flex-1 min-w-0 px-gutter-sm lg:px-gutter-lg py-gutter-md max-w-[1160px]">
        {activeView === 'home' && <HomeFeed />}
        {activeView === 'library' && <LibraryView />}
        {activeView === 'friends' && <FriendsView />}
        {activeView === 'agent' && <SearchAgentView />}
      </main>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-gutter-xl right-gutter-xl z-50 px-gutter-lg py-gutter-sm rounded-full bg-light-inverse-surface dark:bg-dark-inverse-surface text-light-inverse-on-surface dark:text-dark-inverse-on-surface shadow-lg font-label text-label-md flex items-center gap-gutter-sm animate-surface-enter"
        >
          <span
            className="material-symbols-outlined icon-filled text-[16px] text-light-inverse-primary dark:text-dark-inverse-primary"
            aria-hidden="true"
          >
            local_activity
          </span>
          <span>{toastMessage}</span>
        </div>
      )}

      <MediaDetailModal
        item={selectedMedia}
        originRect={selectedMediaOrigin}
        onClose={() => setSelectedMedia(null)}
      />
    </div>
  );
};

const RootGate: React.FC = () => {
  const { user, loading, isNewUser, clearNewUser } = useAuth();

  return (
    <>
      <TheatreCurtains />
      {loading ? (
        <div className="min-h-screen flex items-center justify-center">
          <div className="flex flex-col items-center gap-gutter-sm">
            <img
              src="/popcorn-logo.png"
              alt="Popcorn"
              className="w-12 h-12 object-contain animate-pulse"
            />
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Preparing your theater...
            </span>
          </div>
        </div>
      ) : user ? (
        <PopcornProvider
          key={user.uid}
          user={user}
          isNewUser={isNewUser}
          onOnboardingComplete={clearNewUser}
        >
          <PopcornShell />
        </PopcornProvider>
      ) : (
        <AuthScreen />
      )}
    </>
  );
};

export function App() {
  return (
    <AuthProvider>
      <RootGate />
    </AuthProvider>
  );
}

export default App;
