import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import TokenForm from "../components/TokenForm";
import {
  generateNextTokenNumber,
  loadQueue,
  saveActiveToken,
  saveQueue,
} from "../services/queueStorage";

export default function GenerateToken() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  function handleCreateToken(formData) {
    setSubmitting(true);
    try {
      const currentQueue = loadQueue();
      const tokenNumber = generateNextTokenNumber(currentQueue);
      const id =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? `tok-${crypto.randomUUID().slice(0, 8)}`
          : `tok-${Date.now()}`;

      const newToken = {
        id,
        tokenNumber,
        studentName: formData.studentName,
        studentId: formData.studentId,
        department: formData.department,
        yearOfStudy: formData.yearOfStudy,
        serviceType: formData.serviceType,
        description: formData.description,
        status: "Waiting",
        createdAt: new Date().toISOString(),
      };

      const nextQueue = [...currentQueue, newToken];
      saveQueue(nextQueue);
      saveActiveToken(newToken.id);
      navigate("/my-token", { state: { tokenId: newToken.id } });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="page generate-token-page">
      <h1>Generate Queue Token</h1>
      <p>Fill out your details to join the stationery and print shop queue.</p>
      <TokenForm onSubmit={handleCreateToken} submitting={submitting} />
    </section>
  );
}
