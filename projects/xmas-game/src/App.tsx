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
