import { useEffect } from 'react';
import { audio } from './audio/audio';
import GameView from './engine/GameView';
import CutsceneView from './engine/CutsceneView';
import { AlbumScreen } from './screens/AlbumScreen';
import { EndScreen } from './screens/EndScreen';
import { KeepGoingPrompt } from './screens/KeepGoingPrompt';
import { NoteScreen } from './screens/NoteScreen';
import { PauseMenu } from './screens/PauseMenu';
import { TitleScreen } from './screens/TitleScreen';
import { cutsceneDone, useGameStore } from './store';

export default function App() {
  const { screen, overlay, runId } = useGameStore();

  // The player needs a first touch or key before it can play.
  useEffect(() => {
    const unlock = () => audio.unlock();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  switch (screen) {
    case 'note':
      return <NoteScreen />;
    case 'title':
      return <TitleScreen />;
    case 'over':
      return <EndScreen />;
    case 'album':
      return <AlbumScreen />;
    case 'playing':
      return (
        <>
          <GameView key={runId} />
          {overlay === 'pause' && <PauseMenu />}
          {overlay === 'cutscene' && <CutsceneView onDone={cutsceneDone} />}
          {overlay === 'prompt' && <KeepGoingPrompt />}
        </>
      );
  }
}
