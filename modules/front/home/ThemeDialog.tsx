import type { ReactNode, RefObject } from "react";
type DialogProps = {
  dialog: RefObject<HTMLDialogElement | null>;
  id: string;
  title: string;
  titleId?: string;
  closeId?: string;
  className?: string;
  onClose?: () => void;
  children: ReactNode;
};
export function ThemeDialog({
  dialog,
  id,
  title,
  titleId = id + "-title",
  closeId,
  className,
  onClose,
  children,
}: DialogProps) {
  return (
    <dialog
      ref={dialog}
      id={id}
      className={className}
      aria-labelledby={titleId}
      onClose={onClose}
    >
      <button
        type="button"
        id={closeId}
        className="close"
        aria-label="بستن"
        onClick={() => dialog.current?.close()}
      >
        ×
      </button>
      <h2 id={titleId}>{title}</h2>
      {children}
    </dialog>
  );
}
