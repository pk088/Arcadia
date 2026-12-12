import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';

export default function EmptyState({ icon = 'Gamepad2', title, message, actionTo, actionLabel }) {
  return (
    <div className="empty glass">
      <Icon name={icon} size={34} />
      <h3>{title}</h3>
      <p>{message}</p>
      {actionTo && <Link className="btn btn-primary" to={actionTo}>{actionLabel}</Link>}
    </div>
  );
}
