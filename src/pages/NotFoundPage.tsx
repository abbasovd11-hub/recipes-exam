import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="status">
      <h1>404 — Страница не найдена</h1>
      <Link to="/" className="back-link">
        На главную
      </Link>
    </div>
  );
}