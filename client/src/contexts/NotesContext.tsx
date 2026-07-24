import { createContext, useContext, useState, useEffect, type ReactNode } from "react";

export interface Note {
  imageId: string; // room_style_budget_model
  text: string;
  updatedAt: number;
}

interface NotesContextType {
  notes: Record<string, Note>;
  setNote: (imageId: string, text: string) => void;
  getNote: (imageId: string) => string;
  deleteNote: (imageId: string) => void;
  getAllNotes: () => Note[];
}

const NotesContext = createContext<NotesContextType | null>(null);

export function NotesProvider({ children }: { children: ReactNode }) {
  const [notes, setNotes] = useState<Record<string, Note>>(() => {
    try {
      const saved = localStorage.getItem("redesign-notes");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem("redesign-notes", JSON.stringify(notes));
  }, [notes]);

  const setNote = (imageId: string, text: string) => {
    if (text.trim() === "") {
      // Remove note if empty
      setNotes((prev) => {
        const next = { ...prev };
        delete next[imageId];
        return next;
      });
    } else {
      setNotes((prev) => ({
        ...prev,
        [imageId]: { imageId, text: text.trim(), updatedAt: Date.now() },
      }));
    }
  };

  const getNote = (imageId: string) => {
    return notes[imageId]?.text || "";
  };

  const deleteNote = (imageId: string) => {
    setNotes((prev) => {
      const next = { ...prev };
      delete next[imageId];
      return next;
    });
  };

  const getAllNotes = () => {
    return Object.values(notes).sort((a, b) => b.updatedAt - a.updatedAt);
  };

  return (
    <NotesContext.Provider value={{ notes, setNote, getNote, deleteNote, getAllNotes }}>
      {children}
    </NotesContext.Provider>
  );
}

export function useNotes() {
  const ctx = useContext(NotesContext);
  if (!ctx) throw new Error("useNotes must be used within NotesProvider");
  return ctx;
}
