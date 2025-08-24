
import React, { useState, useCallback } from 'react';
import { AppState } from './types';
import type { Recipe } from './types';
import { extractRecipeFromUrl } from './services/geminiService';
import { ChefHatIcon, LinkIcon, AlertTriangleIcon, PrintIcon, RotateCcwIcon } from './components/icons';

const URLInputForm: React.FC<{ onSubmit: (url: string) => void; isLoading: boolean }> = ({ onSubmit, isLoading }) => {
  const [url, setUrl] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url.trim()) {
      onSubmit(url.trim());
    }
  };

  return (
    <div className="w-full max-w-2xl text-center">
      <div className="flex items-center justify-center gap-3 mb-4">
        <ChefHatIcon className="h-10 w-10 text-slate-700" />
        <h1 className="text-4xl font-bold text-slate-800 tracking-tight">One-Page Recipe</h1>
      </div>
      <p className="text-slate-600 mb-8 max-w-lg mx-auto">
        Tired of scrolling past life stories and ads? Paste a recipe URL below to get just the good stuff, ready to cook or print.
      </p>
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-grow">
          <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://your-favorite-recipe-blog.com/..."
            className="w-full pl-12 pr-4 py-3 border border-slate-300 rounded-lg shadow-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition duration-150"
            disabled={isLoading}
          />
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className="bg-teal-600 text-white font-semibold px-6 py-3 rounded-lg shadow-sm hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition duration-150 disabled:bg-slate-400 disabled:cursor-not-allowed flex items-center justify-center"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Extracting...
            </>
          ) : (
            'Get Recipe'
          )}
        </button>
      </form>
    </div>
  );
};

const LoadingState: React.FC = () => {
    const messages = [
        "Preheating the AI...",
        "Sifting through the web page...",
        "Measuring ingredients...",
        "Simmering the instructions...",
        "Plating the recipe...",
    ];
    const [message, setMessage] = useState(messages[0]);

    React.useEffect(() => {
        let index = 0;
        const intervalId = setInterval(() => {
            index = (index + 1) % messages.length;
            setMessage(messages[index]);
        }, 2000);

        return () => clearInterval(intervalId);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className="text-center p-8">
            <ChefHatIcon className="h-16 w-16 text-teal-600 mx-auto animate-pulse" />
            <p className="mt-4 text-lg font-medium text-slate-700">{message}</p>
        </div>
    );
};

const RecipeDisplay: React.FC<{ recipe: Recipe; onReset: () => void }> = ({ recipe, onReset }) => {
    const handlePrint = () => window.print();
  
    return (
      <div className="w-full bg-white rounded-xl shadow-lg p-6 md:p-10 print:shadow-none print:p-0">
        <div className="print:hidden flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h1 className="text-3xl font-bold text-slate-800 leading-tight">{recipe.title}</h1>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button onClick={onReset} className="flex items-center gap-2 text-sm text-slate-600 bg-slate-100 hover:bg-slate-200 font-medium py-2 px-4 rounded-lg transition">
                <RotateCcwIcon className="w-4 h-4" /> Start Over
            </button>
            <button onClick={handlePrint} className="flex items-center gap-2 text-sm text-white bg-teal-600 hover:bg-teal-700 font-medium py-2 px-4 rounded-lg transition shadow-sm">
                <PrintIcon className="w-4 h-4" /> Print
            </button>
          </div>
        </div>
        <h1 className="hidden print:block text-3xl font-bold text-slate-800 mb-6">{recipe.title}</h1>

        <p className="text-slate-600 mb-8 max-w-3xl">{recipe.description}</p>
  
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8 border-t border-b border-slate-200 py-6">
            {recipe.prepTime && <div><h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Prep Time</h3><p className="text-lg text-slate-800">{recipe.prepTime}</p></div>}
            {recipe.cookTime && <div><h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Cook Time</h3><p className="text-lg text-slate-800">{recipe.cookTime}</p></div>}
            {recipe.servings && <div><h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Servings</h3><p className="text-lg text-slate-800">{recipe.servings}</p></div>}
        </div>
  
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
          <div className="lg:col-span-1">
            <h2 className="text-2xl font-bold text-slate-800 mb-4 border-b-2 border-teal-500 pb-2">Ingredients</h2>
            <ul className="space-y-3">
              {recipe.ingredients.map((ingredient, index) => (
                <li key={index} className="flex items-start">
                  <span className="mr-3 mt-1.5 block h-2 w-2 rounded-full bg-teal-300 flex-shrink-0"></span>
                  <span className="text-slate-700">{ingredient}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold text-slate-800 mb-4 border-b-2 border-teal-500 pb-2">Instructions</h2>
            <ol className="space-y-4">
              {recipe.instructions.map((instruction, index) => (
                <li key={index} className="flex items-start">
                  <span className="mr-4 flex-shrink-0 bg-teal-600 text-white font-bold text-sm w-6 h-6 flex items-center justify-center rounded-full mt-0.5">{index + 1}</span>
                  <span className="text-slate-700 leading-relaxed">{instruction}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    );
};

const ErrorState: React.FC<{ error: string; onRetry: () => void }> = ({ error, onRetry }) => (
    <div className="w-full max-w-md text-center bg-red-50 border-l-4 border-red-400 p-6 rounded-r-lg">
        <div className="flex justify-center items-center mb-4">
            <AlertTriangleIcon className="h-8 w-8 text-red-500" />
            <h2 className="ml-3 text-2xl font-semibold text-red-800">Something went wrong</h2>
        </div>
        <p className="text-red-700 mb-6">{error}</p>
        <button
            onClick={onRetry}
            className="bg-red-500 text-white font-semibold px-6 py-2 rounded-lg shadow-sm hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition duration-150"
        >
            Try Again
        </button>
    </div>
);

function App() {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGetRecipe = useCallback(async (url: string) => {
    setAppState(AppState.LOADING);
    setRecipe(null);
    setError(null);

    try {
      const extractedRecipe = await extractRecipeFromUrl(url);
      setRecipe(extractedRecipe);
      setAppState(AppState.SUCCESS);
    } catch (err: any) {
      setError(err.message || 'An unknown error occurred.');
      setAppState(AppState.ERROR);
    }
  }, []);

  const handleReset = useCallback(() => {
    setAppState(AppState.IDLE);
    setRecipe(null);
    setError(null);
  }, []);

  const renderContent = () => {
    switch (appState) {
      case AppState.IDLE:
        return <URLInputForm onSubmit={handleGetRecipe} isLoading={false} />;
      case AppState.LOADING:
        return (
            <>
                <URLInputForm onSubmit={handleGetRecipe} isLoading={true} />
                <div className="mt-8 w-full max-w-2xl bg-white p-6 rounded-lg shadow-md">
                    <LoadingState />
                </div>
            </>
        );
      case AppState.SUCCESS:
        return recipe ? <RecipeDisplay recipe={recipe} onReset={handleReset} /> : <ErrorState error="Recipe data is missing." onRetry={handleReset} />;
      case AppState.ERROR:
        return error ? <ErrorState error={error} onRetry={handleReset} /> : null;
      default:
        return null;
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-5xl">
        {renderContent()}
      </div>
      <footer className="text-center text-sm text-slate-500 mt-12 print:hidden">
        Powered by AI magic. Recipes are extracted from public web pages.
      </footer>
    </main>
  );
}

export default App;
