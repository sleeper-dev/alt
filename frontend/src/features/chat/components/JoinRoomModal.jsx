import { useState } from "react";
import { useChat } from "../chat.context.jsx";
import { Modal } from "../../../shared/components/Modal.jsx";

export const JoinRoomModal = ({
  onCloseMobile,
  passwordModal,
  setPasswordModal,
}) => {
  const { joinRoom } = useChat();

  const [password, setPassword] = useState("");

  const handlePrivateJoin = () => {
    if (!passwordModal.room) return;

    joinRoom(passwordModal.room.name, password);

    setPasswordModal({
      isOpen: false,
      room: null,
    });

    setPassword("");

    onCloseMobile?.();
  };

  const closePasswordModal = () => {
    setPasswordModal({
      isOpen: false,
      room: null,
    });

    setPassword("");
  };

  return (
    <Modal
      isOpen={passwordModal.isOpen}
      onClose={closePasswordModal}
      title={`Join #${passwordModal.room.name}`}
    >
      <input
        type="password"
        placeholder="Enter room password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="w-full border-2 border-black/90 px-3 py-2 font-mono text-sm focus:outline-none"
      />

      <button
        onClick={handlePrivateJoin}
        className="mt-4 w-full cursor-pointer border-4 border-black/90 bg-[#6bf0ff] px-4 py-2 text-sm font-bold uppercase transition-transform hover:-translate-y-px"
      >
        Join
      </button>
    </Modal>
  );
};
