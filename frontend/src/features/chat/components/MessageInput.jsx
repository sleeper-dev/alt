import { useAuth } from "@/features/auth/auth.context";
import { useMentions } from "@/features/chat/hooks/useMentions";
import { useSocket } from "@/features/socket/SocketProvider";
import { useEffect, useRef, useState } from "react";

export const MessageInput = ({ activeRoom }) => {
  const { socket } = useSocket();
  const { user } = useAuth();

  const [text, setText] = useState("");

  const typingTimeoutRef = useRef(null);
  const isTypingRef = useRef(false);
  const textareaRef = useRef(null);

  const {
    showMentions,
    filteredUsers,
    selectedMentionIndex,
    handleTextChange,
    handleMentionKeyDown,
    selectMention,
    resetMentions,
  } = useMentions({
    text,
    setText,
    currentUsername: user.username,
  });

  const handleTyping = () => {
    if (!socket || !activeRoom) return;

    if (!isTypingRef.current) {
      socket.emit("typing:start", {
        roomName: activeRoom.name,
      });

      isTypingRef.current = true;
    }

    clearTimeout(typingTimeoutRef.current);

    typingTimeoutRef.current = setTimeout(() => {
      socket.emit("typing:stop", {
        roomName: activeRoom.name,
      });

      isTypingRef.current = false;
    }, 1200);
  };

  const handleChange = (e) => {
    const value = e.target.value;

    setText(value);
    handleTyping();
    handleTextChange(value);
  };

  const sendMessage = () => {
    if (!socket) return;

    const content = text.replace(/\r\n/g, "\n");

    if (!content.trim()) return;

    if (content.startsWith("/")) {
      socket.emit("command:send", {
        command: content,
      });
    } else {
      if (!activeRoom) return;

      socket.emit("message:send", {
        roomName: activeRoom.name,
        content,
      });
    }

    if (isTypingRef.current && activeRoom) {
      socket.emit("typing:stop", {
        roomName: activeRoom.name,
      });

      isTypingRef.current = false;
    }

    setText("");
    resetMentions();

    clearTimeout(typingTimeoutRef.current);
  };

  const handleKeyDown = (e) => {
    if (handleMentionKeyDown(e)) {
      return;
    }

    if (e.key === "Enter" && e.shiftKey) {
      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();

      sendMessage();
    }
  };

  useEffect(() => {
    const textarea = textareaRef.current;

    if (!textarea) return;

    textarea.style.height = "0px";
    textarea.style.height = `${textarea.scrollHeight}px`;
  }, [text]);

  useEffect(() => {
    return () => {
      clearTimeout(typingTimeoutRef.current);

      if (isTypingRef.current && socket && activeRoom) {
        socket.emit("typing:stop", {
          roomName: activeRoom.name,
        });
      }
    };
  }, [socket, activeRoom]);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();

        sendMessage();
      }}
      className="border-t-4 border-black/90 p-3 sm:p-4"
    >
      <div className="relative flex items-end gap-2 sm:gap-3">
        {/* MENTION POPUP */}

        {showMentions && filteredUsers.length > 0 && (
          <div className="absolute bottom-full left-0 z-50 mb-2 max-h-60 w-full max-w-70 overflow-x-hidden overflow-y-auto border-2 border-black/90 bg-white shadow-lg sm:w-64">
            {filteredUsers.map((mentionUser, index) => (
              <button
                key={mentionUser.username}
                type="button"
                onClick={() => selectMention(mentionUser.username)}
                className={`block w-full cursor-pointer truncate px-3 py-2 text-left font-mono text-xs sm:text-sm ${
                  index === selectedMentionIndex
                    ? "bg-cyan-200"
                    : "hover:bg-cyan-50"
                }`}
              >
                @{mentionUser.username}
              </button>
            ))}
          </div>
        )}

        <textarea
          ref={textareaRef}
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={
            activeRoom
              ? "Type your message..."
              : "Enter a command (e.g. /help)..."
          }
          rows={1}
          className="max-h-48 min-h-11 min-w-0 flex-1 resize-none overflow-y-auto border-2 border-black/90 bg-transparent px-3 py-2 font-mono text-sm leading-5 focus:outline-none"
        />

        <button
          type="submit"
          className="shrink-0 cursor-pointer border-4 border-black/90 bg-[#6bf0ff] px-3 py-2 text-xs font-bold uppercase transition-transform hover:-translate-y-px sm:px-4 sm:text-sm"
        >
          Send
        </button>
      </div>

      {activeRoom?.slowMode > 0 && (
        <div className="mt-2 font-mono text-[10px] wrap-break-word text-black/50 sm:text-[11px]">
          Slow mode: {activeRoom.slowMode}s
        </div>
      )}
    </form>
  );
};
