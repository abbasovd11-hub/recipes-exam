export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type SortOrder = 'asc' | 'desc';
export type RecipeSortBy = 'rating' | 'name' | '';

export interface Recipe {
  id: number;
  name: string;
  ingredients: string[];
  instructions: string[];
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  difficulty: Difficulty;
  cuisine: string;
  caloriesPerServing: number;
  image: string;
  rating: number;
}

export interface RecipesResponse {
  recipes: Recipe[];
  total: number;
  skip: number;
  limit: number;
}

export interface RecipesQueryParams {
  limit: number;
  skip: number;
  q?: string;
  sortBy?: RecipeSortBy;
  order?: SortOrder;
}

export interface CreateRecipePayload {
  name: string;
  cuisine: string;
  difficulty: Difficulty;
  cookTimeMinutes: number;
  ingredients: string[];
  instructions?: string[];
  servings?: number;
  prepTimeMinutes?: number;
}

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image: string;
  accessToken: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}