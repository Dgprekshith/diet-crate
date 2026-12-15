import { useUI } from "../context/UIContext.jsx";

export default function Toast() {
  const { toast, hideToast, openDrawer } = useUI();
  return (
    <div className="toast" id="toast" role="status" aria-live="polite" hidden={!toast}>
      {toast && (
        <>
          <span>{toast.text}</span>
          <button type="button" onClick={() => { hideToast(); openDrawer(); }}>View cart</button>
        </>
      )}
    </div>
  );
}
