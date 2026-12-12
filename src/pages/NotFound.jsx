import { Link } from 'react-router-dom';

export default function NotFound({ message = 'The page you are looking for does not exist.' }) {
  return (
    <div className="container page not-found">
      <p className="code">404</p>
      <h1>Level not found</h1>
      <p>{message}</p>
      <div className="row center">
        <Link className="btn btn-primary" to="/">Go home</Link>
        <Link className="btn" to="/games">Browse games</Link>
      </div>
    </div>
  );
}
