import React from "react";

export function AlertDialog({ message, onClose }) {
  return (
    <div className="alert-dialog">
      <p>{message}</p>
      <button onClick={onClose}>Close</button>
    </div>
  );
}

export function AlertDialogAction({ label, onAction }) {
  return (
    <button onClick={onAction} className="alert-dialog-action">
      {label}
    </button>
  );
}
