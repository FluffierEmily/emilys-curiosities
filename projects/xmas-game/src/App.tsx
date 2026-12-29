import { useEffect } from 'react';
import { audio } from './audio/audio';
import GameView from './engine/GameView';
import CutsceneView from './engine/CutsceneView';
import { AlbumScreen } from './screens/AlbumScreen';
import { ControlsScreen } from './screens/ControlsScreen';
import { EndScreen } from './screens/EndScreen';
import { HunterCard } from './screens/HunterCard';
import { IconButton, PlayIcon, StopIcon } from './screens/shared';
import { NoteScreen } from './screens/NoteScreen';
import { PauseMenu } from './screens/PauseMenu';
import { TitleScreen } from './screens/TitleScreen';
import { quitRun, resumeRun, useGameStore } from './store';

export default function App() {
  const { screen, overlay, hunter, runId } = useGameStore();

  // The player needs a first touch or key before it can play.
  useEffect(() => {
    // Only these events may start sound on a touch screen. Each one tries again until the
    // context runs.
    const events = ['touchend', 'pointerup', 'click', 'keydown'] as const;
    const remove = () => {
      for (const name of events) window.removeEventListener(name, unlock, true);
    };
    function unlock() {
      if (audio.unlock()) remove();
    }
    for (const name of events) window.addEventListener(name, unlock, true);
    return remove;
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
          {overlay === 'controls' && <ControlsScreen />}
          {overlay === 'hunter' && hunter && <HunterCard kind={hunter} />}
          {overlay === 'cutscene' && (
            <CutsceneView>
              <IconButton label="Play next lap" onClick={resumeRun} icon={<PlayIcon />} showLabel />
              <IconButton label="End run" onClick={quitRun} icon={<StopIcon />} quiet showLabel />
            </CutsceneView>
          )}
        </>
      );
  }
}
