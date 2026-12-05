import { theme } from "../theme";

export default function Modal({ open, title, onClose, children }) {
  if (!open) return null;
  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(10,10,10,.45)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 50,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: theme.card,
          borderRadius: 16,
          padding: 24,
          minWidth: 380,
          maxWidth: "90vw",
          boxShadow: "0 20px 50px rgba(0,0,0,.18)",
          fontFamily: theme.font,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h3 style={{ margin: 0, fontSize: 16, color: theme.text }}>{title}</h3>
          <button
            onClick={onClose}
            style={{ border: "none", background: "transparent", cursor: "pointer", fontSize: 16, color: theme.muted }}
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
