import { useCallback, useEffect, useState } from 'react';
import {
  getQueueStats,
  getQueueTabCounts,
  getServiceBreakdown,
  getWaitingQueue,
  loadActiveToken,
  loadAvgServiceDuration,
  loadQueue,
  subscribeToQueueUpdates,
} from '../services/queueStorage';

/**
 * Subscribe to queue state, configured service duration, and active student token via LocalStorage.
 */
export function useQueue() {
  const [queue, setQueue] = useState(() => loadQueue());
  const [activeToken, setActiveToken] = useState(() => loadActiveToken());
  const [avgServiceMinutes, setAvgServiceMinutes] = useState(() =>
    loadAvgServiceDuration()
  );

  const refresh = useCallback(() => {
    const latestQueue = loadQueue();
    setQueue(latestQueue);
    setActiveToken(loadActiveToken(latestQueue));
    setAvgServiceMinutes(loadAvgServiceDuration());
  }, []);

  useEffect(() => {
    return subscribeToQueueUpdates(refresh);
  }, [refresh]);

  const stats = getQueueStats(queue, avgServiceMinutes);
  const waitingQueue = getWaitingQueue(queue);
  const currentlyServing = stats.serving;

  return {
    queue,
    activeToken,
    avgServiceMinutes,
    stats,
    tabCounts: getQueueTabCounts(stats),
    serviceBreakdown: getServiceBreakdown(queue),
    currentlyServing,
    nextWaiting: waitingQueue[0] || null,
    waitingQueue,
    isUserBeingServed:
      Boolean(activeToken) &&
      Boolean(currentlyServing) &&
      activeToken.id === currentlyServing.id,
    refresh,
  };
}
