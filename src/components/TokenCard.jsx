import React from "react";

function formatTimestamp(isoString) {
  if (!isoString) return "—";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function TokenCard({ token, tokensAhead = null, isActive = false }) {
  if (!token) return null;

  const statusSlug = token.status.toLowerCase().replace(/\s+/g, "-");

  return (
    <article className={`token-card status-${statusSlug}`}>
      <div className="token-card-header">
        <div>
          <span className="token-number">{token.tokenNumber}</span>
          {isActive && <span className="badge badge-active">Active Token</span>}
        </div>
        <span className={`badge badge-${statusSlug}`}>{token.status}</span>
      </div>

      <dl className="token-details">
        <div>
          <dt>Student</dt>
          <dd>{token.studentName}</dd>
        </div>
        <div>
          <dt>Student ID</dt>
          <dd>{token.studentId}</dd>
        </div>
        <div>
          <dt>Department</dt>
          <dd>
            {token.department}
            {token.yearOfStudy ? ` (${token.yearOfStudy})` : ""}
          </dd>
        </div>
        <div>
          <dt>Service</dt>
          <dd>{token.serviceType}</dd>
        </div>
        {token.description && (
          <div>
            <dt>Description</dt>
            <dd>{token.description}</dd>
          </div>
        )}
        <div>
          <dt>Requested At</dt>
          <dd>{formatTimestamp(token.createdAt)}</dd>
        </div>
        {token.status === "Waiting" && tokensAhead !== null && (
          <div>
            <dt>Queue Position</dt>
            <dd>
              {tokensAhead === 0
                ? "Next in line (0 ahead)"
                : `${tokensAhead} token${tokensAhead === 1 ? "" : "s"} ahead`}
            </dd>
          </div>
        )}
      </dl>
    </article>
  );
}
