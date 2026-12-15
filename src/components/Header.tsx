import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import type { RootState } from '../store/store';

export function Header() {
  const favoritesCount = useSelector((state: RootState) => state.favorites.items.length);

  return (
    <header className="header">
      <div className="container header-inner">
        <Link to="/" className="logo">
          Рецепты
        </Link>
        <nav className="nav">
          <Link to="/">Все рецепты</Link>
          <Link to="/favorites">Избранное ({favoritesCount})</Link>
        </nav>
      </div>
    </header>
  );
}