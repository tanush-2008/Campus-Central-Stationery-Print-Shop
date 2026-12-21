import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import TokenCard from "../components/TokenCard";
import {
  loadActiveToken,
  loadQueue,
  saveActiveToken,
  subscribeQueue,
} from "../services/queueStorage";

export default function MyToken() {
  const location = useLocation();
  const [queue, setQueue] = useState(() => loadQueue());
  const [activeToken, setActiveToken] = useState(() => loadActiveToken());

  useEffect(() => {
    if (location.state?.tokenId) {
      saveActiveToken(location.state.tokenId);
    }
    const sync = () => {
      setQueue(loadQueue());
      setActiveToken(loadActiveToken());
    };
    sync();
    return subscribeQueue(sync);
  }, [location.state?.tokenId]);

  const currentToken = useMemo(() => {
    if (!activeToken) return null;
    return queue.find((item) => item.id === activeToken.id) || null;
  }, [queue, activeToken]);

  const tokensAhead = useMemo(() => {
    if (!currentToken || currentToken.status !== "Waiting") return null;
    const waitingSorted = queue
      .filter((item) => item.status === "Waiting")
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    const idx = waitingSorted.findIndex((item) => item.id === currentToken.id);
    return idx === -1 ? null : idx;
  }, [queue, currentToken]);

  return (
    <section className="page my-token-page">
      <h1>My Token</h1>

      {!currentToken ? (
        <div className="empty-state">
          <p>No active token found in your browser storage.</p>
          <Link to="/generate" className="btn-primary">
            Generate a Token
          </Link>
        </div>
      ) : (
        <TokenCard
          token={currentToken}
          tokensAhead={tokensAhead}
          isActive
        />
      )}
    </section>
  );
}
