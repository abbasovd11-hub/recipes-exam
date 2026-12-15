import { useDispatch, useSelector } from 'react-redux';
import { Link, useParams } from 'react-router-dom';
import { useGetRecipeByIdQuery } from '../api/recipesApi';
import { toggleFavorite } from '../features/favorites/favoritesSlice';
import type { RootState } from '../store/store';

export function RecipeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const numericId = Number(id);
  const isInvalidId = !id || Number.isNaN(numericId);

  const { data: recipe, isLoading, isError } = useGetRecipeByIdQuery(numericId, {
    skip: isInvalidId,
  });

  const dispatch = useDispatch();
  const isFav = useSelector((state: RootState) =>
    state.favorites.items.some((item) => item.id === numericId)
  );

  if (isInvalidId || isError) {
    return (
      <div className="status">
        <h2>Рецепт не найден</h2>
        <Link to="/" className="back-link">
          ← Назад к списку
        </Link>
      </div>
    );
  }

  if (isLoading || !recipe) {
    return <p className="status">Загрузка рецепта...</p>;
  }

  return (
    <div className="detail">
      <Link to="/" className="back-link">
        ← Назад к списку
      </Link>

      <div className="detail-top">
        {recipe.image && (
          <img src={recipe.image} alt={recipe.name} className="detail-img" />
        )}
        <div className="detail-info">
          <h1>{recipe.name}</h1>
          <p>Кухня: {recipe.cuisine}</p>
          <p>Сложность: {recipe.difficulty}</p>
          <p>Порции: {recipe.servings}</p>
          <p>Калории: {recipe.caloriesPerServing} ккал</p>
          <p>Рейтинг: {recipe.rating}</p>
          <button
            type="button"
            className={isFav ? 'btn btn-fav active' : 'btn btn-fav'}
            onClick={() => dispatch(toggleFavorite(recipe))}
          >
            {isFav ? 'В избранном' : 'В избранное'}
          </button>
        </div>
      </div>

      <h2>Ингредиенты</h2>
      <ul className="list">
        {recipe.ingredients.map((item, idx) => (
          <li key={idx}>{item}</li>
        ))}
      </ul>

      <h2>Шаги приготовления</h2>
      <ol className="list">
        {recipe.instructions.map((step, idx) => (
          <li key={idx}>{step}</li>
        ))}
      </ol>
    </div>
  );
}