import { zodResolver } from '@hookform/resolvers/zod';
import { useFieldArray, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useAddRecipeMutation } from '../api/recipesApi';

const recipeSchema = z.object({
  name: z.string().trim().min(2, 'Введите название рецепта'),
  cuisine: z.string().trim().min(2, 'Введите кухню'),
  difficulty: z.enum(['Easy', 'Medium', 'Hard']),
  cookTimeMinutes: z
    .number({ message: 'Укажите время готовки' })
    .int('Укажите целое число минут')
    .min(1, 'Минимум 1 минута')
    .max(600, 'Максимум 600 минут'),
  servings: z
    .number({ message: 'Укажите количество порций' })
    .int('Укажите целое число порций')
    .min(1, 'Минимум 1 порция')
    .max(50, 'Максимум 50 порций'),
  ingredients: z
    .array(
      z.object({
        value: z.string().trim().min(1, 'Заполните ингредиент или удалите поле'),
      })
    )
    .min(1, 'Добавьте хотя бы один ингредиент'),
  instructions: z
    .array(
      z.object({
        value: z.string().trim().min(1, 'Заполните шаг или удалите поле'),
      })
    )
    .min(1, 'Добавьте хотя бы один шаг приготовления'),
});

type RecipeFormValues = z.infer<typeof recipeSchema>;

export function CreateRecipePage() {
  const navigate = useNavigate();
  const [addRecipe, { isLoading, error }] = useAddRecipeMutation();

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RecipeFormValues>({
    resolver: zodResolver(recipeSchema),
    defaultValues: {
      name: '',
      cuisine: '',
      difficulty: 'Easy',
      cookTimeMinutes: 20,
      servings: 2,
      ingredients: [{ value: '' }],
      instructions: [{ value: '' }],
    },
  });

  const ingredientsField = useFieldArray({
    control,
    name: 'ingredients',
  });

  const instructionsField = useFieldArray({
    control,
    name: 'instructions',
  });

  const onSubmit = async (values: RecipeFormValues) => {
    try {
      await addRecipe({
        name: values.name,
        cuisine: values.cuisine,
        difficulty: values.difficulty,
        cookTimeMinutes: values.cookTimeMinutes,
        servings: values.servings,
        ingredients: values.ingredients.map((item) => item.value.trim()),
        instructions: values.instructions.map((item) => item.value.trim()),
      }).unwrap();

      navigate('/');
    } catch {
      // ошибка отобразится ниже
    }
  };

  return (
    <div className="form-page">
      <h1>Новый рецепт</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="form-box">
        <div className="form-field">
          <label htmlFor="name">Название</label>
          <input id="name" type="text" {...register('name')} />
          {errors.name && (
            <p className="field-error">{errors.name.message}</p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="cuisine">Кухня</label>
          <input id="cuisine" type="text" {...register('cuisine')} />
          {errors.cuisine && (
            <p className="field-error">{errors.cuisine.message}</p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="difficulty">Сложность</label>
          <select id="difficulty" {...register('difficulty')}>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="cookTimeMinutes">Время готовки (мин)</label>
          <input
            id="cookTimeMinutes"
            type="number"
            {...register('cookTimeMinutes', { valueAsNumber: true })}
          />
          {errors.cookTimeMinutes && (
            <p className="field-error">{errors.cookTimeMinutes.message}</p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="servings">Порции</label>
          <input
            id="servings"
            type="number"
            {...register('servings', { valueAsNumber: true })}
          />
          {errors.servings && (
            <p className="field-error">{errors.servings.message}</p>
          )}
        </div>

        <div className="form-field">
          <label>Ингредиенты</label>
          {ingredientsField.fields.map((field, index) => (
            <div key={field.id} className="array-row">
              <input
                type="text"
                placeholder={`Ингредиент ${index + 1}`}
                {...register(`ingredients.${index}.value`)}
              />
              {ingredientsField.fields.length > 1 && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => ingredientsField.remove(index)}
                >
                  Удалить
                </button>
              )}
              {errors.ingredients?.[index]?.value && (
                <p className="field-error">
                  {errors.ingredients[index]?.value?.message}
                </p>
              )}
            </div>
          ))}
          <button
            type="button"
            className="btn"
            onClick={() => ingredientsField.append({ value: '' })}
          >
            + Добавить ингредиент
          </button>
          {typeof errors.ingredients?.message === 'string' && (
            <p className="field-error">{errors.ingredients.message}</p>
          )}
        </div>

        <div className="form-field">
          <label>Шаги приготовления</label>
          {instructionsField.fields.map((field, index) => (
            <div key={field.id} className="array-row">
              <input
                type="text"
                placeholder={`Шаг ${index + 1}`}
                {...register(`instructions.${index}.value`)}
              />
              {instructionsField.fields.length > 1 && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => instructionsField.remove(index)}
                >
                  Удалить
                </button>
              )}
              {errors.instructions?.[index]?.value && (
                <p className="field-error">
                  {errors.instructions[index]?.value?.message}
                </p>
              )}
            </div>
          ))}
          <button
            type="button"
            className="btn"
            onClick={() => instructionsField.append({ value: '' })}
          >
            + Добавить шаг
          </button>
          {typeof errors.instructions?.message === 'string' && (
            <p className="field-error">{errors.instructions.message}</p>
          )}
        </div>

        {error && (
          <p className="status error">Не удалось создать рецепт</p>
        )}

        <button type="submit" className="btn" disabled={isLoading}>
          {isLoading ? 'Сохраняем...' : 'Создать рецепт'}
        </button>
      </form>
    </div>
  );
}