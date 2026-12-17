import type { Recommendation } from "@closet/shared";
import { requestErrorMessage } from "@closet/shared/client";
import { useState, useTransition } from "react";
import { useTranslation } from "react-i18next";

import { toChatLocale } from "@/features/stylist-chat-sheet/stylist-chat-sheet.utils.js";
import { useApiClient } from "@/shared/hooks/use-api-client.js";

export function useStylistChat() {
  const { i18n } = useTranslation();
  const api = useApiClient();
  const [message, setMessage] = useState("");
  const [reply, setReply] = useState<string | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const canSend = message.trim().length > 0 && !isPending;

  function send(prompt?: string) {
    const trimmed = (prompt ?? message).trim();
    if (!trimmed || isPending) {
      return;
    }

    startTransition(async () => {
      setError(null);
      setReply(null);
      setRecommendations([]);
      try {
        const result = await api.chat({
          message: trimmed,
          locale: toChatLocale(i18n.language),
        });
        setReply(result.reply);
        setRecommendations(result.recommendations);
        setMessage("");
      } catch (err) {
        setError(requestErrorMessage(err, i18n.language));
      }
    });
  }

  return {
    message,
    setMessage,
    reply,
    recommendations,
    error,
    busy: isPending,
    canSend,
    send,
  };
}
