import { Modal } from "../../../shared/components/Modal.jsx";
import { useChat } from "../chat.context.jsx";

export const CreateRoomModal = () => {
  const chat = useChat();

  return (
    <Modal
      isOpen={chat.showCreateModal}
      onClose={() => chat.setShowCreateModal(false)}
      title="Create Room"
    >
      <form onSubmit={chat.handleCreateRoom} className="space-y-4">
        <input
          type="text"
          placeholder="Room name"
          value={chat.newRoomName}
          onChange={(e) => chat.setNewRoomName(e.target.value)}
          className="w-full border-2 border-black/90 px-3 py-2 font-mono text-sm focus:outline-none"
        />

        <input
          type="text"
          placeholder="Room topic (optional)"
          value={chat.newRoomTopic}
          onChange={(e) => chat.setNewRoomTopic(e.target.value)}
          className="w-full border-2 border-black/90 px-3 py-2 font-mono text-sm focus:outline-none"
        />

        <label className="flex cursor-pointer items-center gap-2 font-mono text-sm">
          <input
            type="checkbox"
            checked={chat.isPrivate}
            onChange={(e) => chat.setIsPrivate(e.target.checked)}
          />
          Private room 🔒
        </label>

        {chat.isPrivate && (
          <input
            type="password"
            placeholder="Enter room password"
            value={chat.roomPassword}
            onChange={(e) => chat.setRoomPassword(e.target.value)}
            className="w-full border-2 border-black/90 px-3 py-2 font-mono text-sm focus:outline-none"
          />
        )}

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => chat.setShowCreateModal(false)}
            className="flex-1 cursor-pointer border-2 border-black/90 bg-white px-3 py-2 text-sm font-bold transition-transform hover:-translate-y-px"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={chat.creating}
            className="flex-1 cursor-pointer border-4 border-black/90 bg-[#6bf0ff] px-3 py-2 text-sm font-bold uppercase transition-transform hover:-translate-y-px disabled:opacity-50"
          >
            {chat.creating ? "Creating..." : "Create"}
          </button>
        </div>
      </form>
    </Modal>
  );
};
