import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useLoginMutation } from '../api/recipesApi';
import { setCredentials } from '../features/auth/authSlice';

const loginSchema = z.object({
  username: z.string().trim().min(1, 'Введите логин'),
  password: z.string().min(1, 'Введите пароль'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [login, { isLoading, error }] = useLoginMutation();

  const from =
    (location.state as { from?: { pathname?: string } } | null)?.from
      ?.pathname || '/';

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    try {
      const userData = await login(values).unwrap();
      dispatch(setCredentials(userData));
      navigate(from, { replace: true });
    } catch {
      // ошибка отобразится ниже
    }
  };

  const fillDemoUser = () => {
    setValue('username', 'emilys', { shouldValidate: true });
    setValue('password', 'emilyspass', { shouldValidate: true });
  };

  return (
    <div className="form-page">
      <h1>Вход</h1>

      <button
        type="button"
        className="btn"
        onClick={fillDemoUser}
        style={{ marginBottom: 12 }}
      >
        Подставить тестовый аккаунт (emilys)
      </button>

      <form onSubmit={handleSubmit(onSubmit)} className="form-box">
        <div className="form-field">
          <label htmlFor="username">Логин</label>
          <input id="username" type="text" {...register('username')} />
          {errors.username && (
            <p className="field-error">{errors.username.message}</p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="password">Пароль</label>
          <input id="password" type="password" {...register('password')} />
          {errors.password && (
            <p className="field-error">{errors.password.message}</p>
          )}
        </div>

        {error && <p className="status error">Неверный логин или пароль</p>}

        <button type="submit" className="btn" disabled={isLoading}>
          {isLoading ? 'Входим...' : 'Войти'}
        </button>
      </form>
    </div>
  );
}