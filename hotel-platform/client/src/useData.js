import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';

export default function useData(path) {
  const [state, setState] = useState({ data: null, error: '' });
  const load = useCallback(() => {
    if (!path) return;
    api(path).then((data) => setState({ data, error: '' })).catch((e) => setState({ data: null, error: e.message }));
  }, [path]);
  useEffect(load, [load]);
  return { ...state, reload: load };
}
