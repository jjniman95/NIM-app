import React, { useCallback, useRef, useState } from 'react';
import { AboutNimaScreen } from './screens/AboutNimaScreen';
import { ConversationScreen } from './screens/ConversationScreen';
import { CreateProfileScreen } from './screens/CreateProfileScreen';
import { HomeScreen } from './screens/HomeScreen';
import { MergingPulsesScreen } from './screens/MergingPulsesScreen';
import { MyProfileScreen } from './screens/MyProfileScreen';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { SocialInvolvementScreen } from './screens/SocialInvolvementScreen';
import { SplashScreen } from './screens/SplashScreen';

type AppRoute =
  | { name: 'splash' }
  | { name: 'onboarding' }
  | { name: 'createProfile' }
  | { name: 'socialInvolvementOnboarding' }
  | { name: 'home' }
  | { name: 'myProfile' }
  | { name: 'socialInvolvementEdit' }
  | { name: 'aboutNima' }
  | { name: 'merging'; conversationId: string; otherPulseName: string }
  | { name: 'conversation'; conversationId: string; pulseName: string };

export const App: React.FC = () => {
  const [route, setRoute] = useState<AppRoute>({ name: 'splash' });
  const [snackMessage, setSnackMessage] = useState<string | null>(null);
  const snackTimerRef = useRef<number | null>(null);

  const showSnack = useCallback((msg: string) => {
    setSnackMessage(msg);
    if (snackTimerRef.current !== null) {
      window.clearTimeout(snackTimerRef.current);
    }
    snackTimerRef.current = window.setTimeout(() => {
      setSnackMessage(null);
    }, 3000);
  }, []);

  const handleSplashComplete = useCallback((profileCompleted: boolean) => {
    setRoute(profileCompleted ? { name: 'home' } : { name: 'onboarding' });
  }, []);

  const handleStartMerging = useCallback(
    (conversationId: string, otherPulseName: string) => {
      setRoute({ name: 'merging', conversationId, otherPulseName });
    },
    [],
  );

  const handleOpenConversation = useCallback(
    (conversationId: string, pulseName: string) => {
      setRoute({ name: 'conversation', conversationId, pulseName });
    },
    [],
  );

  const handleBackToHome = useCallback(() => {
    setRoute({ name: 'home' });
  }, []);

  return (
    <>
      {route.name === 'splash' && (
        <SplashScreen onComplete={handleSplashComplete} />
      )}

      {route.name === 'onboarding' && (
        <OnboardingScreen
          onGetStarted={() => setRoute({ name: 'createProfile' })}
        />
      )}

      {route.name === 'createProfile' && (
        <CreateProfileScreen
          onNext={() => setRoute({ name: 'socialInvolvementOnboarding' })}
          showSnack={showSnack}
        />
      )}

      {route.name === 'socialInvolvementOnboarding' && (
        <SocialInvolvementScreen
          finishToHome
          onBack={() => setRoute({ name: 'createProfile' })}
          onFinished={() => setRoute({ name: 'home' })}
          showSnack={showSnack}
        />
      )}

      {route.name === 'home' && (
        <HomeScreen
          onOpenMyProfile={() => setRoute({ name: 'myProfile' })}
          onOpenAboutNima={() => setRoute({ name: 'aboutNima' })}
          onStartMerging={handleStartMerging}
          onOpenConversation={handleOpenConversation}
          showSnack={showSnack}
        />
      )}

      {route.name === 'myProfile' && (
        <MyProfileScreen
          onBack={handleBackToHome}
          onOpenSocialInvolvement={() =>
            setRoute({ name: 'socialInvolvementEdit' })
          }
          showSnack={showSnack}
        />
      )}

      {route.name === 'socialInvolvementEdit' && (
        <SocialInvolvementScreen
          finishToHome={false}
          onBack={() => setRoute({ name: 'myProfile' })}
          onFinished={() => setRoute({ name: 'myProfile' })}
          showSnack={showSnack}
        />
      )}

      {route.name === 'aboutNima' && (
        <AboutNimaScreen onBack={handleBackToHome} />
      )}

      {route.name === 'merging' && (
        <MergingPulsesScreen
          conversationId={route.conversationId}
          otherPulseName={route.otherPulseName}
          onMerged={handleOpenConversation}
        />
      )}

      {route.name === 'conversation' && (
        <ConversationScreen
          conversationId={route.conversationId}
          pulseName={route.pulseName}
          onBackToHome={handleBackToHome}
          showSnack={showSnack}
        />
      )}

      {snackMessage && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-32px)] max-w-sm pointer-events-none">
          <div className="bg-[#334155] text-white text-sm font-medium px-4 py-3 rounded-xl shadow-2xl border border-white/10">
            {snackMessage}
          </div>
        </div>
      )}
    </>
  );
};

export default App;
