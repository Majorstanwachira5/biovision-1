"use client";

import { useEffect, useState, useCallback } from "react";

interface DraftItem<T> {
  id: string;
  data: T;
  updatedAt: number;
  trashed?: boolean;
}

export function useDraftManager<T>(storageKey: string, initialValue: T) {
  const [currentDraft, setCurrentDraft] = useState<T>(initialValue);
  const [draftId, setDraftId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // 🧠 Utility: Load all drafts (including trashed)
  const getAllDrafts = useCallback((): DraftItem<T>[] => {
    if (typeof window === 'undefined') return [];
    const raw = localStorage.getItem(storageKey);
    return raw ? JSON.parse(raw) : [];
  }, [storageKey]);

  // 💾 Save all drafts back to localStorage
  const saveAllDrafts = useCallback(
    (drafts: DraftItem<T>[]) => {
      if (typeof window === 'undefined') return;
      localStorage.setItem(storageKey, JSON.stringify(drafts));
    },
    [storageKey]
  );

  // 🪄 Debounced auto-save (2s delay)
  useEffect(() => {
    if (!currentDraft) return;
    const timeout = setTimeout(() => {
      const drafts = getAllDrafts();
      const id = draftId || crypto.randomUUID();

      const existingIndex = drafts.findIndex((d) => d.id === id);
      const newDraft: DraftItem<T> = {
        id,
        data: currentDraft,
        updatedAt: Date.now(),
      };

      if (existingIndex >= 0) {
        drafts[existingIndex] = newDraft;
      } else {
        drafts.push(newDraft);
      }

      saveAllDrafts(drafts);
      setDraftId(id);
      setIsSaving(false);
    }, 2000);

    setIsSaving(true);
    return () => clearTimeout(timeout);
  }, [currentDraft, draftId, getAllDrafts, saveAllDrafts]);

  // 📥 Load the latest non-trashed draft on mount
  useEffect(() => {
    const drafts = getAllDrafts().filter((d) => !d.trashed);
    if (drafts.length > 0) {
      const latest = drafts.sort((a, b) => b.updatedAt - a.updatedAt)[0];
      setCurrentDraft(latest.data);
      setDraftId(latest.id);
    }
  }, [getAllDrafts]);

  // 🗑️ Move a draft to trash
  const trashDraft = () => {
    if (!draftId) return;
    const drafts = getAllDrafts();
    const index = drafts.findIndex((d) => d.id === draftId);
    if (index >= 0) {
      drafts[index].trashed = true;
      saveAllDrafts(drafts);
    }
  };

  // 🔁 Restore a draft from trash
  const restoreDraft = (id: string) => {
    const drafts = getAllDrafts();
    const index = drafts.findIndex((d) => d.id === id);
    if (index >= 0) {
      drafts[index].trashed = false;
      saveAllDrafts(drafts);
      setCurrentDraft(drafts[index].data);
      setDraftId(id);
    }
  };

  // ❌ Permanently delete a draft
  const deleteDraftPermanently = (id: string) => {
    const drafts = getAllDrafts().filter((d) => d.id !== id);
    saveAllDrafts(drafts);
  };

  // 🆕 Create new draft
  const createNewDraft = () => {
    setCurrentDraft(initialValue);
    setDraftId(null);
  };

  // 🧹 Clear all drafts
  const clearAll = () => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(storageKey);
    setCurrentDraft(initialValue);
    setDraftId(null);
  };

  const activeDrafts = getAllDrafts().filter((d) => !d.trashed);
  const trashedDrafts = getAllDrafts().filter((d) => d.trashed);

  return {
    currentDraft,
    setCurrentDraft,
    isSaving,
    activeDrafts,
    trashedDrafts,
    trashDraft,
    restoreDraft,
    deleteDraftPermanently,
    createNewDraft,
    clearAll,
  };
}
