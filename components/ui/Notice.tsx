"use client";

import Modal from "./Modal";

export type NoticeText = { title: string; detail: string; action?: string };

type Props = NoticeText & {
  onClose: () => void;
  onAccept?: () => void;
  disabled?: boolean;
};

export default function Notice({ title, detail, action, onClose, onAccept, disabled }: Props) {
  return (
    <Modal title={title} onClose={onClose} notice>
      <p id="notice-detail">{detail}</p>
      <div className="noticeActions">
        {onAccept && <button type="button" onClick={onClose}>Quay lại</button>}
        <button type="button" disabled={disabled} onClick={onAccept ?? onClose}>
          {action ?? "Đã hiểu"}
        </button>
      </div>
    </Modal>
  );
}
