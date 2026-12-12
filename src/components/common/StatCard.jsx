import { useCountUp } from '../../hooks/useCountUp.js';
import Icon from './Icon.jsx';

export default function StatCard({ icon, label, value, suffix = '' }) {
  const shown = useCountUp(value);
  return (
    <div className="stat glass">
      <Icon name={icon} />
      <strong>{shown.toLocaleString()}{suffix}</strong>
      <span>{label}</span>
    </div>
  );
}
