import { useEffect, useRef, useState } from "react";
import { api } from "../../../shared/utils/axios.js";

export const useMentions = ({ text, setText, currentUsername }) => {
  const [showMentions, setShowMentions] = useState(false);
  const [selectedMentionIndex, setSelectedMentionIndex] = useState(0);
  const [mentionUsers, setMentionUsers] = useState([]);

  const mentionTimeoutRef = useRef(null);
  const abortRef = useRef(null);

  const filteredUsers = mentionUsers
    .filter(
      (user) => user.username.toLowerCase() !== currentUsername?.toLowerCase(),
    )
    .slice(0, 5);

  const handleTextChange = (value) => {
    const match = value.match(/(?:^|\s)@([a-zA-Z0-9_]*)$/);

    if (!match) {
      setShowMentions(false);
      setMentionUsers([]);

      abortRef.current?.abort();

      return;
    }

    const query = match[1];

    setShowMentions(true);
    setSelectedMentionIndex(0);

    if (!query.trim()) {
      setMentionUsers([]);
      return;
    }

    clearTimeout(mentionTimeoutRef.current);

    mentionTimeoutRef.current = setTimeout(async () => {
      try {
        abortRef.current?.abort();

        abortRef.current = new AbortController();

        const { data } = await api.get(`/users/search?q=${query}`, {
          signal: abortRef.current.signal,
        });

        setMentionUsers(data);
      } catch (err) {
        if (err.name === "CanceledError" || err.code === "ERR_CANCELED") {
          return;
        }

        console.error("Failed to search users for mention:", err);
      }
    }, 200);
  };

  const selectMention = (username) => {
    setText((prev) =>
      prev.replace(/(?:^|\s)@[a-zA-Z0-9_]*$/, ` @${username} `),
    );

    setShowMentions(false);
    setMentionUsers([]);
    setSelectedMentionIndex(0);
  };

  const handleMentionKeyDown = (e) => {
    if (!showMentions || filteredUsers.length === 0) {
      return false;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();

      setSelectedMentionIndex((prev) =>
        prev < filteredUsers.length - 1 ? prev + 1 : 0,
      );

      return true;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();

      setSelectedMentionIndex((prev) =>
        prev > 0 ? prev - 1 : filteredUsers.length - 1,
      );

      return true;
    }

    if (e.key === "Enter" || e.key === "Tab") {
      e.preventDefault();

      selectMention(filteredUsers[selectedMentionIndex].username);

      return true;
    }

    if (e.key === "Escape") {
      e.preventDefault();

      setShowMentions(false);

      return true;
    }

    return false;
  };

  const closeMentions = () => {
    setShowMentions(false);
  };

  const resetMentions = () => {
    abortRef.current?.abort();

    clearTimeout(mentionTimeoutRef.current);

    setShowMentions(false);
    setMentionUsers([]);
    setSelectedMentionIndex(0);
  };

  useEffect(() => {
    return () => {
      clearTimeout(mentionTimeoutRef.current);
      abortRef.current?.abort();
    };
  }, []);

  return {
    showMentions,
    filteredUsers,
    selectedMentionIndex,

    handleTextChange,
    handleMentionKeyDown,
    selectMention,
    closeMentions,
    resetMentions,
  };
};
