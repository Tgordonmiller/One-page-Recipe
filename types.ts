
export enum AppState {
  IDLE,
  LOADING,
  SUCCESS,
  ERROR,
}

export interface Recipe {
  title: string;
  description: string;
  prepTime: string;
  cookTime: string;
  servings: string;
  ingredients: string[];
  instructions: string[];
}
