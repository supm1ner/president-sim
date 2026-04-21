import { useEffect } from 'react';
import { useGameStore } from './store/useGameStore';
import { useSettingsStore, applyTheme } from './store/useSettingsStore';
import { Splash } from './components/Splash';
import { Tutorial } from './components/Tutorial';
import { Game } from './components/Game';
import { GameOver } from './components/GameOver';

export default function App() {
  const screen = useGameStore(s => s.screen);
  const theme = useSettingsStore(s => s.theme);

  useEffect(() => { applyTheme(theme); }, [theme]);

  return (
    <>
      {screen === 'splash'   && <Splash />}
      {screen === 'tutorial' && <Tutorial />}
      {screen === 'game'     && <Game />}
      {screen === 'gameover' && <GameOver />}
    </>
  );
}
