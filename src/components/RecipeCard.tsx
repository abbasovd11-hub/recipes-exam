import type { MouseEvent } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { toggleFavorite } from '../features/favorites/favoritesSlice';
import type { RootState } from '../store/store';
import type { Recipe } from '../types/recipe';

interface RecipeCardProps {
  recipe: Recipe;
}

export function RecipeCard({ recipe }: RecipeCardProps) {
  const dispatch = useDispatch();
  const isFav = useSelector((state: RootState) =>
    state.favorites.items.some((item) => item.id === recipe.id)
  );

  const totalTime = recipe.prepTimeMinutes + recipe.cookTimeMinutes;

  const handleFavoriteClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(toggleFavorite(recipe));
  };

  return (
    <Link to={`/recipes/${recipe.id}`} className="card">
      {recipe.image && (
        <img src={recipe.image} alt={recipe.name} className="card-img" />
      )}
      <div className="card-body">
        <h3 className="card-title">{recipe.name}</h3>
        <p className="card-meta">Кухня: {recipe.cuisine}</p>
        <p className="card-meta">Сложность: {recipe.difficulty}</p>
        <p className="card-meta">Время: {totalTime} мин.</p>
        <p className="card-meta">Рейтинг: {recipe.rating}</p>
        <button
          type="button"
          className={isFav ? 'btn btn-fav active' : 'btn btn-fav'}
          onClick={handleFavoriteClick}
        >
          {isFav ? 'В избранном' : 'В избранное'}
        </button>
      </div>
    </Link>
  );
}