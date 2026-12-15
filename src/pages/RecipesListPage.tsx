import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useGetRecipesQuery } from '../api/recipesApi';
import { RecipeCard } from '../components/RecipeCard';
import type { RecipeSortBy, SortOrder } from '../types/recipe';

const PAGE_SIZE = 12;

export function RecipesListPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const pageParam = Number(searchParams.get('page') ?? '1');
  const currentPage = Number.isNaN(pageParam) || pageParam < 1 ? 1 : pageParam;
  const urlQuery = searchParams.get('q') ?? '';
  const sortByParam = (searchParams.get('sortBy') ?? '') as RecipeSortBy;
  const orderParam = (searchParams.get('order') ?? 'asc') as SortOrder;

  const [searchInput, setSearchInput] = useState(urlQuery);

  useEffect(() => {
    setSearchInput(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const trimmed = searchInput.trim();
      if (trimmed !== urlQuery) {
        const next = new URLSearchParams(searchParams);
        if (trimmed) {
          next.set('q', trimmed);
        } else {
          next.delete('q');
        }
        next.set('page', '1');
        setSearchParams(next);
      }
    }, 400);

    return () => window.clearTimeout(timer);
  }, [searchInput, urlQuery, searchParams, setSearchParams]);

  const { data, isLoading, isError, isFetching } = useGetRecipesQuery({
    limit: PAGE_SIZE,
    skip: (currentPage - 1) * PAGE_SIZE,
    q: urlQuery || undefined,
    sortBy: sortByParam || undefined,
    order: sortByParam ? orderParam : undefined,
  });

  const handlePageChange = (nextPage: number) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(nextPage));
    setSearchParams(next);
  };

  const handleSortChange = (value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value) {
      next.delete('sortBy');
      next.delete('order');
    } else {
      const [field, dir] = value.split(':') as [RecipeSortBy, SortOrder];
      next.set('sortBy', field);
      next.set('order', dir);
    }
    next.set('page', '1');
    setSearchParams(next);
  };

  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;
  const sortSelectValue = sortByParam ? `${sortByParam}:${orderParam}` : '';

  return (
    <div>
      <h1>Список рецептов</h1>

      <div className="toolbar">
        <input
          type="search"
          className="search-input"
          placeholder="Поиск рецептов..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />

        <select
          className="sort-select"
          value={sortSelectValue}
          onChange={(e) => handleSortChange(e.target.value)}
        >
          <option value="">Без сортировки</option>
          <option value="rating:desc">Рейтинг: по убыванию</option>
          <option value="rating:asc">Рейтинг: по возрастанию</option>
          <option value="name:asc">Название: А–Я</option>
          <option value="name:desc">Название: Я–А</option>
        </select>
      </div>

      {isLoading && <p className="status">Загрузка рецептов...</p>}

      {isError && <p className="status error">Ошибка загрузки данных</p>}

      {!isLoading && !isError && data && (
        <>
          {data.recipes.length === 0 ? (
            <p className="status">Ничего не найдено</p>
          ) : (
            <div className="grid">
              {data.recipes.map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </div>
          )}

          {data.total > PAGE_SIZE && (
            <div className="pagination">
              <button
                type="button"
                className="btn"
                disabled={currentPage <= 1 || isFetching}
                onClick={() => handlePageChange(currentPage - 1)}
              >
                Назад
              </button>
              <span className="page-info">
                Страница {currentPage} из {totalPages}
              </span>
              <button
                type="button"
                className="btn"
                disabled={currentPage >= totalPages || isFetching}
                onClick={() => handlePageChange(currentPage + 1)}
              >
                Вперёд
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}