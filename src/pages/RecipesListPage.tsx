import { useGetRecipesQuery } from '../api/recipesApi';
import { RecipeCard } from '../components/RecipeCard';

export function RecipesListPage() {
  const { data, isLoading, isError } = useGetRecipesQuery({
    limit: 12,
    skip: 0,
  });

  if (isLoading) {
    return <p className="status">Загрузка рецептов...</p>;
  }

  if (isError || !data) {
    return <p className="status error">Ошибка загрузки данных</p>;
  }

  return (
    <div>
      <h1>Список рецептов</h1>
      <div className="grid">
        {data.recipes.map((recipe) => (
          <RecipeCard key={recipe.id} recipe={recipe} />
        ))}
      </div>
    </div>
  );
}