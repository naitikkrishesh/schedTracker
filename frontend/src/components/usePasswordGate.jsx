import { useState, useEffect, useCallback, useRef } from "react";
import { passwordsApi } from "../api";
import PasswordModal from "./PasswordModal";

/**
 * Point 4: if no password is set for the category, skip the modal and
 * call the action directly with null password. Only show the modal when
 * a password IS set for that category.
 *
 * Usage:
 *   const { gate, PasswordGateModal } = usePasswordGate();
 *   gate("add_subject", async (pw) => { await subjectsApi.add(name, pw); });
 *   // In JSX: {PasswordGateModal}
 */
export function usePasswordGate() {
  const [categoryStatus, setCategoryStatus] = useState({}); // { category: bool }
  const [pwPrompt, setPwPrompt] = useState(null);
  const [pwErr, setPwErr] = useState("");
  const [pwLoading, setPwLoading] = useState(false);
  const loadedRef = useRef(false);

  const loadCategories = useCallback(async () => {
    if (loadedRef.current) return;
    try {
      const list = await passwordsApi.listCategories();
      const map = {};
      list.forEach((c) => { map[c.category] = c.is_set; });
      setCategoryStatus(map);
      loadedRef.current = true;
    } catch (e) {}
  }, []);

  useEffect(() => { loadCategories(); }, [loadCategories]);

  // Call this instead of opening modal directly.
  const gate = useCallback((category, onConfirm) => {
    // If categories not yet loaded, or password not set — run directly with null
    if (!categoryStatus[category]) {
      onConfirm(null);
      return;
    }
    setPwErr("");
    setPwPrompt({ category, onConfirm });
  }, [categoryStatus]);

  // Also expose a way to re-load category status (e.g. after setting a password)
  const refreshCategories = useCallback(() => {
    loadedRef.current = false;
    loadCategories();
  }, [loadCategories]);

  const confirmPassword = async (password) => {
    setPwLoading(true); setPwErr("");
    try {
      await pwPrompt.onConfirm(password);
      setPwPrompt(null);
    } catch (e) {
      setPwErr(e.message);
    }
    setPwLoading(false);
  };

  const PasswordGateModal = pwPrompt ? (
    <PasswordModal
      title="Password Required"
      subtitle={`This action (${pwPrompt.category.replace(/_/g, " ")}) is password-protected.`}
      loading={pwLoading}
      error={pwErr}
      onConfirm={confirmPassword}
      onCancel={() => setPwPrompt(null)}
    />
  ) : null;

  return { gate, PasswordGateModal, refreshCategories };
}
