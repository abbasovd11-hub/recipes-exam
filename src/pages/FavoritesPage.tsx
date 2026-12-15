import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { RecipeCard } from '../components/RecipeCard';
import type { RootState } from '../store/store';

export function FavoritesPage() {
  const favorites = useSelector((state: RootState) => state.favorites.items);

  return (
    <div>
      <h1>Избранное</h1>

      {favorites.length === 0 ? (
        <div className="status">
          <p>В избранном пусто</p>
          <Link to="/" className="back-link">
            ← Перейти к рецептам
          </Link>
        </div>
      ) : (
        <div className="grid">
          {favorites.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      )}
    </div>
  );
}