import { createBrowserRouter } from 'react-router-dom';
import { Home } from '../pages/Home';
import { Game } from '../pages/Game';
import { Results } from '../pages/Results';

const router = createBrowserRouter([
  {
    path: '/',
    Component: Home,
  },
  {
    path: '/game',
    Component: Game,
  },
  {
    path: '/result',
    Component: Results,
  },
]);

export default router;
