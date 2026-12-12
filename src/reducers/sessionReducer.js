export const createSession = (difficulty) => ({
  status: 'idle', // idle | playing | paused | over
  difficulty,
  runId: 0,
  score: 0,
  progress: 0,
  seconds: 0,
  resume: null,
  result: null,
});

export function sessionReducer(state, action) {
  switch (action.type) {
    case 'difficulty':
      return { ...createSession(action.difficulty), runId: state.runId };
    case 'start':
      return {
        ...createSession(action.resume?.difficulty ?? state.difficulty),
        status: 'playing',
        runId: state.runId + 1,
        resume: action.resume?.data ?? null,
        seconds: action.resume?.seconds ?? 0,
        score: action.resume?.data.score ?? 0,
      };
    case 'pause':
      return state.status === 'playing' ? { ...state, status: 'paused' } : state;
    case 'unpause':
      return state.status === 'paused' ? { ...state, status: 'playing' } : state;
    case 'score':
      return state.status === 'over' ? state : { ...state, score: action.score };
    case 'progress':
      return { ...state, progress: Math.min(1, Math.max(0, action.progress)) };
    case 'tick':
      return state.seconds === action.seconds ? state : { ...state, seconds: action.seconds };
    case 'finish':
      return { ...state, status: 'over', result: action.result, score: action.result.score };
    default:
      return state;
  }
}
