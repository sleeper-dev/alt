import { useSocket } from "@/features/socket/SocketProvider";
import { api } from "@/shared/utils/axios";
import { useEffect, useRef, useState } from "react";

export const useMessages = (activeRoom) => {
  const { socket } = useSocket();

  const [messages, setMessages] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);

  const messagesEndRef = useRef(null);
  const initialLoadRef = useRef(true);
  const loadingOlderRef = useRef(false);

  useEffect(() => {
    if (!socket) return;

    let cancelled = false;

    const fetchMessages = async () => {
      if (!activeRoom) {
        setMessages([]);
        setHasMore(false);
        return;
      }

      try {
        const { data } = await api.get(`/messages/${activeRoom.name}`, {
          params: {
            limit: 50,
          },
        });

        if (cancelled) return;

        setMessages(data.messages);
        setHasMore(data.hasMore);
      } catch (err) {
        console.error("Failed to fetch messages:", err);
      }
    };

    const handleNewMessage = (msg) => {
      if (!activeRoom || msg.roomName !== activeRoom.name) return;

      setMessages((prev) => [...prev, msg]);
    };

    const handleSystemMessage = (msg) => {
      if (!msg.roomName) {
        setMessages((prev) => [
          ...prev,
          {
            ...msg,
            _id: `sys-${Date.now()}-${Math.random()}`,
          },
        ]);

        return;
      }

      if (!activeRoom || msg.roomName !== activeRoom.name) return;

      setMessages((prev) => [
        ...prev,
        {
          ...msg,
          _id: `sys-${Date.now()}-${Math.random()}`,
        },
      ]);
    };

    socket.on("message:new", handleNewMessage);
    socket.on("system:message", handleSystemMessage);

    fetchMessages();

    return () => {
      cancelled = true;

      socket.off("message:new", handleNewMessage);
      socket.off("system:message", handleSystemMessage);
    };
  }, [activeRoom?.name, socket]);

  useEffect(() => {
    const container = messagesEndRef.current?.parentElement;

    if (!container || messages.length === 0) {
      return;
    }

    if (initialLoadRef.current) {
      messagesEndRef.current?.scrollIntoView({
        behavior: "auto",
      });

      initialLoadRef.current = false;

      return;
    }

    if (loadingOlderRef.current) {
      return;
    }

    const threshold = 120;

    const isNearBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight <
      threshold;

    if (isNearBottom) {
      messagesEndRef.current?.scrollIntoView({
        behavior: "smooth",
      });
    }
  }, [messages]);

  const loadOlderMessages = async () => {
    if (!activeRoom || loadingOlder || loadingOlderRef.current || !hasMore) {
      return;
    }

    const container = messagesEndRef.current?.parentElement;

    if (!container || messages.length === 0) {
      return;
    }

    const oldestMessage = messages[0];

    if (!oldestMessage?.createdAt || !oldestMessage?._id) {
      return;
    }

    try {
      loadingOlderRef.current = true;
      setLoadingOlder(true);

      const previousScrollHeight = container.scrollHeight;

      const { data } = await api.get(`/messages/${activeRoom.name}`, {
        params: {
          limit: 50,
          beforeCreatedAt: oldestMessage.createdAt,
          beforeId: oldestMessage._id,
        },
      });

      setMessages((prev) => [...data.messages, ...prev]);

      setHasMore(data.hasMore);

      requestAnimationFrame(() => {
        const newScrollHeight = container.scrollHeight;

        container.scrollTop += newScrollHeight - previousScrollHeight;
      });
    } catch (err) {
      console.error("Failed to load older messages:", err);
    } finally {
      loadingOlderRef.current = false;
      setLoadingOlder(false);
    }
  };

  useEffect(() => {
    const container = messagesEndRef.current?.parentElement;

    if (!container) return;

    const handleScroll = () => {
      if (container.scrollTop <= 100) {
        loadOlderMessages();
      }
    };

    container.addEventListener("scroll", handleScroll);

    return () => {
      container.removeEventListener("scroll", handleScroll);
    };
  }, [activeRoom?.name, messages, hasMore, loadingOlder]);

  useEffect(() => {
    initialLoadRef.current = true;
  }, [activeRoom?.name]);

  return {
    messages,
    hasMore,
    loadingOlder,
    messagesEndRef,
  };
};
