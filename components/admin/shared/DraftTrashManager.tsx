"use client";

import React, { useState } from 'react';
import { FileText, Trash2, RotateCcw, X, Clock } from 'lucide-react';

interface DraftItem<T> {
  id: string;
  data: T;
  updatedAt: number;
  trashed?: boolean;
}

interface DraftTrashManagerProps<T> {
  activeDrafts: DraftItem<T>[];
  trashedDrafts: DraftItem<T>[];
  onRestoreDraft: (id: string) => void;
  onDeletePermanently: (id: string) => void;
  renderDraftTitle: (data: T) => string;
  isSaving?: boolean;
}

export function DraftTrashManager<T>({
  activeDrafts,
  trashedDrafts,
  onRestoreDraft,
  onDeletePermanently,
  renderDraftTitle,
  isSaving = false,
}: DraftTrashManagerProps<T>) {
  const [showDrafts, setShowDrafts] = useState(false);
  const [showTrash, setShowTrash] = useState(false);

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3">
      {/* Save indicator */}
      {isSaving && (
        <div className="bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 text-sm">
          <Clock className="h-4 w-4 animate-spin" />
          Saving draft...
        </div>
      )}

      {/* Drafts Panel */}
      {showDrafts && (
        <div className="bg-white rounded-lg shadow-2xl w-80 max-h-96 overflow-hidden flex flex-col border border-gray-200">
          <div className="flex items-center justify-between p-4 border-b bg-gray-50">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-600" />
              <h3 className="font-semibold text-gray-900">Drafts ({activeDrafts.length})</h3>
            </div>
            <button
              onClick={() => setShowDrafts(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="overflow-y-auto flex-1">
            {activeDrafts.length === 0 ? (
              <div className="p-6 text-center text-gray-500">
                <FileText className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                <p>No drafts saved</p>
              </div>
            ) : (
              <ul className="divide-y">
                {activeDrafts.map((draft) => (
                  <li
                    key={draft.id}
                    className="p-3 hover:bg-gray-50 cursor-pointer"
                    onClick={() => onRestoreDraft(draft.id)}
                  >
                    <div className="font-medium text-sm text-gray-900 truncate">
                      {renderDraftTitle(draft.data)}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {formatDate(draft.updatedAt)}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Trash Panel */}
      {showTrash && (
        <div className="bg-white rounded-lg shadow-2xl w-80 max-h-96 overflow-hidden flex flex-col border border-gray-200">
          <div className="flex items-center justify-between p-4 border-b bg-gray-50">
            <div className="flex items-center gap-2">
              <Trash2 className="h-5 w-5 text-red-600" />
              <h3 className="font-semibold text-gray-900">Trash ({trashedDrafts.length})</h3>
            </div>
            <button
              onClick={() => setShowTrash(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="overflow-y-auto flex-1">
            {trashedDrafts.length === 0 ? (
              <div className="p-6 text-center text-gray-500">
                <Trash2 className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                <p>Trash is empty</p>
              </div>
            ) : (
              <ul className="divide-y">
                {trashedDrafts.map((draft) => (
                  <li key={draft.id} className="p-3 hover:bg-gray-50">
                    <div className="font-medium text-sm text-gray-900 truncate">
                      {renderDraftTitle(draft.data)}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      Deleted {formatDate(draft.updatedAt)}
                    </div>
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => onRestoreDraft(draft.id)}
                        className="text-xs text-green-600 hover:text-green-700 flex items-center gap-1"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Restore
                      </button>
                      <button
                        onClick={() => {
                          if (confirm('Permanently delete this draft?')) {
                            onDeletePermanently(draft.id);
                          }
                        }}
                        className="text-xs text-red-600 hover:text-red-700 flex items-center gap-1"
                      >
                        <X className="h-3 w-3" />
                        Delete Forever
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-2">
        <button
          onClick={() => {
            setShowDrafts(!showDrafts);
            setShowTrash(false);
          }}
          className="bg-white hover:bg-gray-50 text-gray-700 rounded-full p-3 shadow-lg border border-gray-200 relative"
          title="View Drafts"
        >
          <FileText className="h-5 w-5" />
          {activeDrafts.length > 0 && (
            <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
              {activeDrafts.length}
            </span>
          )}
        </button>
        <button
          onClick={() => {
            setShowTrash(!showTrash);
            setShowDrafts(false);
          }}
          className="bg-white hover:bg-gray-50 text-gray-700 rounded-full p-3 shadow-lg border border-gray-200 relative"
          title="View Trash"
        >
          <Trash2 className="h-5 w-5" />
          {trashedDrafts.length > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
              {trashedDrafts.length}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
