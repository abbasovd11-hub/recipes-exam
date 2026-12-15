import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { logout } from '../features/auth/authSlice';
import type { RootState } from '../store/store';

export function Header() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const favoritesCount = useSelector(
    (state: RootState) => state.favorites.items.length
  );
  const { accessToken, user } = useSelector((state: RootState) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  return (
    <header className="header">
      <div className="container header-inner">
        <Link to="/" className="logo">
          Рецепты
        </Link>

        <nav className="nav">
          <Link to="/">Все рецепты</Link>
          <Link to="/favorites">Избранное ({favoritesCount})</Link>
          <Link to="/recipes/new">Новый рецепт</Link>

          {accessToken ? (
            <>
              <span className="user-badge">
                {user ? `${user.firstName} (${user.username})` : 'Пользователь'}
              </span>
              <button type="button" className="btn" onClick={handleLogout}>
                Выйти
              </button>
            </>
          ) : (
            <Link to="/login">Войти</Link>
          )}
        </nav>
      </div>
    </header>
  );
}