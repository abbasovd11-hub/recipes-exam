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

const initialRecipes: Recipe[] = [
  {
    id: 1,
    name: 'Классический борщ',
    ingredients: [
      'Говядина на кости — 400 г',
      'Свёкла — 2 шт.',
      'Капуста белокочанная — 250 г',
      'Картофель — 3 шт.',
      'Морковь и лук — по 1 шт.',
      'Томатная паста — 2 ст. л.',
      'Чеснок, соль, лавровый лист и зелень',
    ],
    instructions: [
      'Сварите мясной бульон на медленном огне около часа, затем достаньте мясо и нарежьте.',
      'Натрите свёклу и морковь, обжарьте с луком и томатной пастой.',
      'Добавьте в кипящий бульон нарезанный картофель и капусту, варите 15 минут.',
      'Положите зажарку, мясо, специи и чеснок, потомите ещё 5–7 минут.',
    ],
    prepTimeMinutes: 25,
    cookTimeMinutes: 75,
    servings: 4,
    difficulty: 'Medium',
    cuisine: 'Русская',
    caloriesPerServing: 310,
    image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=800&q=80',
    rating: 4.9,
  },
  {
    id: 2,
    name: 'Паста Карбонара',
    ingredients: [
      'Спагетти — 300 г',
      'Бекон или гуанчиале — 150 г',
      'Желтки — 3 шт.',
      'Сыр пармезан — 70 г',
      'Чёрный перец и соль',
    ],
    instructions: [
      'Отварите спагетти в подсоленной воде до состояния al dente.',
      'Обжарьте нарезанный бекон на сковороде до лёгкой румяности.',
      'Смешайте желтки с тёртым пармезаном и чёрным перцем.',
      'Снимите сковороду с огня, добавьте пасту и немного воды от варки, влейте яично-сырную смесь и быстро перемешайте.',
    ],
    prepTimeMinutes: 10,
    cookTimeMinutes: 15,
    servings: 2,
    difficulty: 'Medium',
    cuisine: 'Итальянская',
    caloriesPerServing: 540,
    image: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=800&q=80',
    rating: 4.8,
  },
  {
    id: 3,
    name: 'Сырники из творога',
    ingredients: [
      'Творог — 400 г',
      'Яйцо — 1 шт.',
      'Мука — 3–4 ст. л.',
      'Сахар — 2 ст. л.',
      'Щепотка соли и растительное масло для жарки',
    ],
    instructions: [
      'Разомните творог вилкой, смешайте с яйцом, сахаром, солью и мукой.',
      'Сформируйте небольшие сырники, при необходимости обваляйте в муке.',
      'Обжарьте на среднем огне по 3–4 минуты с каждой стороны до золотистой корочки.',
    ],
    prepTimeMinutes: 10,
    cookTimeMinutes: 10,
    servings: 3,
    difficulty: 'Easy',
    cuisine: 'Домашняя',
    caloriesPerServing: 260,
    image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=800&q=80',
    rating: 4.7,
  },
  {
    id: 4,
    name: 'Салат Цезарь с курицей',
    ingredients: [
      'Куриное филе — 250 г',
      'Листья салата романо — 1 пучок',
      'Помидоры черри — 150 г',
      'Сухарики — 60 г',
      'Сыр пармезан — 40 г',
      'Соус цезарь — по вкусу',
    ],
    instructions: [
      'Обжарьте куриное филе со специями до готовности и нарежьте ломтиками.',
      'Порвите листья салата, разрежьте черри пополам.',
      'Соедините салат, курицу, сухарики и тёртый сыр, заправьте соусом перед подачей.',
    ],
    prepTimeMinutes: 15,
    cookTimeMinutes: 12,
    servings: 2,
    difficulty: 'Easy',
    cuisine: 'Европейская',
    caloriesPerServing: 380,
    image: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=800&q=80',
    rating: 4.6,
  },
  {
    id: 5,
    name: 'Курица в кисло-сладком соусе',
    ingredients: [
      'Куриное филе — 400 г',
      'Болгарский перец — 1 шт.',
      'Ананас консервированный — 150 г',
      'Соевый соус — 3 ст. л.',
      'Кетчуп или томатная паста — 2 ст. л.',
      'Крахмал — 1 ч. л.',
    ],
    instructions: [
      'Нарежьте курицу и перец кубиками, обжарьте курицу до румяности.',
      'Добавьте перец и кусочки ананаса, прогрейте пару минут.',
      'Влейте соевый соус с томатной пастой и разведённым крахмалом, перемешайте до загустения.',
    ],
    prepTimeMinutes: 15,
    cookTimeMinutes: 15,
    servings: 3,
    difficulty: 'Medium',
    cuisine: 'Азиатская',
    caloriesPerServing: 410,
    image: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=800&q=80',
    rating: 4.8,
  },
  {
    id: 6,
    name: 'Овсяная каша с ягодами',
    ingredients: [
      'Овсяные хлопья — 100 г',
      'Молоко или вода — 250 мл',
      'Свежие или замороженные ягоды — 100 г',
      'Мёд или банан — по вкусу',
    ],
    instructions: [
      'Доведите молоко или воду до кипения, всыпьте овсяные хлопья.',
      'Варите на слабом огне 5–7 минут, периодически помешивая.',
      'Выложите в тарелку, добавьте ягоды и мёд.',
    ],
    prepTimeMinutes: 5,
    cookTimeMinutes: 7,
    servings: 1,
    difficulty: 'Easy',
    cuisine: 'Завтрак',
    caloriesPerServing: 290,
    image: 'https://images.unsplash.com/photo-1517673400267-0251440c45dc?w=800&q=80',
    rating: 4.5,
  },
];

let recipesDb: Recipe[] = [...initialRecipes];
let nextRecipeId = initialRecipes.length + 1;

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
      queryFn: ({ limit, skip, q, sortBy, order }) => {
        const trimmedQ = q?.trim().toLowerCase() ?? '';
        let filtered = trimmedQ
          ? recipesDb.filter(
              (item) =>
                item.name.toLowerCase().includes(trimmedQ) ||
                item.cuisine.toLowerCase().includes(trimmedQ)
            )
          : [...recipesDb];

        if (sortBy) {
          const dir = order === 'desc' ? -1 : 1;
          filtered = [...filtered].sort((a, b) => {
            if (sortBy === 'rating') {
              return (a.rating - b.rating) * dir;
            }
            if (sortBy === 'name') {
              return a.name.localeCompare(b.name, 'ru') * dir;
            }
            return 0;
          });
        }

        const total = filtered.length;
        const sliced = filtered.slice(skip, skip + limit);

        return {
          data: {
            recipes: sliced,
            total,
            skip,
            limit,
          },
        };
      },
    }),
    getRecipeById: builder.query<Recipe, number>({
      queryFn: (id) => {
        const found = recipesDb.find((item) => item.id === id);
        if (!found) {
          return {
            error: {
              status: 404,
              data: { message: 'Рецепт не найден' },
            },
          };
        }
        return { data: found };
      },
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
      queryFn: (payload) => {
        const created: Recipe = {
          id: nextRecipeId++,
          name: payload.name,
          cuisine: payload.cuisine,
          difficulty: payload.difficulty,
          cookTimeMinutes: payload.cookTimeMinutes,
          prepTimeMinutes: payload.prepTimeMinutes ?? 10,
          ingredients: payload.ingredients,
          instructions: ['Приготовьте ингредиенты и следуйте рецепту.'],
          servings: 2,
          caloriesPerServing: 300,
          image:
            'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80',
          rating: 4.5,
        };
        recipesDb = [created, ...recipesDb];
        return { data: created };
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