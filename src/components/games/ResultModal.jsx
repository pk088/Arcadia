import { Link } from 'react-router-dom';
import { formatTime } from '../../utils/format.js';
import { useCountUp } from '../../hooks/useCountUp.js';
import Confetti from '../common/Confetti.jsx';
import Modal from '../common/Modal.jsx';

const TITLES = { won: 'You win!', lost: 'Game over', draw: 'It’s a draw' };

export default function ResultModal({ result, onPlayAgain, onClose }) {
  const score = useCountUp(result.score);
  return (
    <Modal title={TITLES[result.outcome]} onClose={onClose}>
      {result.outcome === 'won' && <Confetti />}
      <p>{result.message}</p>
      <p className="big-score">{score.toLocaleString()}</p>
      <p>
        {formatTime(result.seconds)} played
        {result.isBest && <span className="badge">New best</span>}
      </p>
      <div className="row center">
        <button type="button" className="btn btn-primary" onClick={onPlayAgain} autoFocus>Play again</button>
        <Link className="btn" to="/games">Back to games</Link>
      </div>
    </Modal>
  );
}
