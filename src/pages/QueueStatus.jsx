import React, { useEffect, useMemo, useState } from "react";
import QueueTable from "../components/QueueTable";
import NowServingBanner from "../components/NowServingBanner";
import { loadActiveToken, loadQueue, subscribeQueue } from "../services/queueStorage";

export default function QueueStatus() {
  const [queue, setQueue] = useState(() => loadQueue());
  const [activeToken, setActiveToken] = useState(() => loadActiveToken());

  useEffect(() => {
    const sync = () => {
      setQueue(loadQueue());
      setActiveToken(loadActiveToken());
    };
    sync();
    return subscribeQueue(sync);
  }, []);

  const { currentlyServing, waitingQueue, completedQueue } = useMemo(() => {
    const sorted = [...queue].sort(
      (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
    );
    return {
      currentlyServing:
        sorted.find((item) => item.status === "Currently Serving") || null,
      waitingQueue: sorted.filter((item) => item.status === "Waiting"),
      completedQueue: sorted.filter((item) => item.status === "Completed"),
    };
  }, [queue]);

  return (
    <section className="page queue-status-page">
      <h1>Live Queue Status</h1>

      <section className="serving-section">
        <h2>Currently Serving</h2>
        {currentlyServing ? (
          <TokenCard
            token={currentlyServing}
            isActive={activeToken?.id === currentlyServing.id}
          />
        ) : (
          <p>No token is currently being served.</p>
        )}
      </section>

      <section className="waiting-section">
        <h2>Waiting Queue (FCFS)</h2>
        <QueueTable
          tokens={waitingQueue}
          mode="public"
          activeTokenId={activeToken?.id}
          emptyMessage="No students are currently waiting."
        />
      </section>

      <section className="completed-section">
        <h2>Completed Tokens</h2>
        <QueueTable
          tokens={completedQueue}
          mode="public"
          activeTokenId={activeToken?.id}
          emptyMessage="No completed tokens yet."
        />
      </section>
    </section>
  );
}
