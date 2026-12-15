import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type {
  AuthUser,
  CreateRecipePayload,
  LoginCredentials,
  Recipe,
  RecipesQueryParams,
  RecipesResponse,
} from '../types/recipe';

interface RootStateWithAuth {
  auth?: {
    accessToken?: string | null;
  };
}

export const recipesApi = createApi({
  reducerPath: 'recipesApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://dummyjson.com',
    prepareHeaders: (headers, { getState }) => {
      const state = getState() as RootStateWithAuth;
      const token = state.auth?.accessToken;
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  endpoints: (builder) => ({
    getRecipes: builder.query<RecipesResponse, RecipesQueryParams>({
      query: ({ limit, skip, q, sortBy, order }) => {
        const params = new URLSearchParams();
        params.set('limit', String(limit));
        params.set('skip', String(skip));
        if (sortBy) {
          params.set('sortBy', sortBy);
          params.set('order', order ?? 'asc');
        }

        const trimmedQ = q?.trim() ?? '';
        if (trimmedQ) {
          params.set('q', trimmedQ);
          return `/recipes/search?${params.toString()}`;
        }

        return `/recipes?${params.toString()}`;
      },
    }),
    getRecipeById: builder.query<Recipe, number>({
      query: (id) => `/recipes/${id}`,
    }),
    login: builder.mutation<AuthUser, LoginCredentials>({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: {
          ...credentials,
          expiresInMins: 60,
        },
      }),
    }),
    getMe: builder.query<AuthUser, void>({
      query: () => '/auth/me',
    }),
    addRecipe: builder.mutation<Recipe, CreateRecipePayload>({
      query: (payload) => ({
        url: '/recipes/add',
        method: 'POST',
        body: {
          ...payload,
          prepTimeMinutes: payload.prepTimeMinutes ?? 0,
        },
      }),
      async onQueryStarted(payload, { dispatch, getState, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;

          const newRecipe: Recipe = {
            ...data,
            id: data.id ?? Date.now(),
            name: data.name || payload.name,
            cuisine: data.cuisine || payload.cuisine,
            difficulty: data.difficulty || payload.difficulty,
            cookTimeMinutes: data.cookTimeMinutes ?? payload.cookTimeMinutes,
            prepTimeMinutes: data.prepTimeMinutes ?? payload.prepTimeMinutes ?? 0,
            servings: data.servings ?? payload.servings ?? 2,
            ingredients: data.ingredients?.length
              ? data.ingredients
              : payload.ingredients,
            instructions: data.instructions?.length
              ? data.instructions
              : payload.instructions ?? [],
            caloriesPerServing: data.caloriesPerServing ?? 250,
            image: data.image || '',
            rating: typeof data.rating === 'number' ? data.rating : 5.0,
          };

          dispatch(
            recipesApi.util.upsertQueryData(
              'getRecipeById',
              newRecipe.id,
              newRecipe
            )
          );

          const cachedArgs = recipesApi.util.selectCachedArgsForQuery(
            getState(),
            'getRecipes'
          );

          for (const args of cachedArgs) {
            if (args.skip === 0 && !(args.q && args.q.trim())) {
              dispatch(
                recipesApi.util.updateQueryData('getRecipes', args, (draft) => {
                  draft.recipes.unshift(newRecipe);
                  if (draft.recipes.length > args.limit) {
                    draft.recipes.pop();
                  }
                  draft.total += 1;
                })
              );
            }
          }
        } catch {
          // ошибка мутации обработается в компоненте
        }
      },
    }),
  }),
});

export const {
  useGetRecipesQuery,
  useGetRecipeByIdQuery,
  useLoginMutation,
  useGetMeQuery,
  useAddRecipeMutation,
} = recipesApi;