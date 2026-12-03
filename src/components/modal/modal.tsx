import React, { ReactNode, useEffect, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { CloseIcon } from "@ya.praktikum/react-developer-burger-ui-components";

import styles from "./modal.module.css";

const modalRoot = document.getElementById("react-modals") as HTMLElement;

interface ModalProps {
  onClose: () => void;
  label: string;
  children: ReactNode;
}

function Modal({ children, label, onClose }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    dialog.showModal();
    return () => dialog.close();
  }, []);

  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;

      const dialogs = modalRoot.querySelectorAll("dialog:modal");
      if (dialogs[dialogs.length - 1] !== dialogRef.current) return;

      event.preventDefault();
      onClose();
    }

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  return createPortal(
    <dialog
      ref={dialogRef}
      className={styles.modal}
      data-cy="modal"
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && event.detail > 0) onClose();
      }}
    >
      <div className={styles.content}>
        <button type="button" className={styles.closeButton} onClick={onClose} aria-label="Закрыть">
          <CloseIcon type="primary" />
        </button>
        {children}
      </div>
    </dialog>,
    modalRoot
  );
}

export default Modal;
