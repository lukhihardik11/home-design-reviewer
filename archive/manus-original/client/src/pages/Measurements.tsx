import { useState } from "react";
import { cn } from "@/lib/utils";
import { ROOMS } from "@/lib/data";
import type { Room } from "@/lib/data";
import { Ruler, Plus, Trash2, Save, Edit3, Check } from "lucide-react";
import { toast } from "sonner";

interface Measurement {
  id: string;
  room: string;
  item: string;
  width: string;
  height: string;
  depth: string;
  notes: string;
}

const STORAGE_KEY = "124crain_measurements";

function loadMeasurements(): Measurement[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch { return []; }
}

function saveMeasurements(measurements: Measurement[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(measurements));
}

export default function Measurements() {
  const [measurements, setMeasurements] = useState<Measurement[]>(loadMeasurements);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [roomFilter, setRoomFilter] = useState<string>("all");
  const [showAdd, setShowAdd] = useState(false);
  const [newMeasurement, setNewMeasurement] = useState<Omit<Measurement, "id">>({
    room: "lr", item: "", width: "", height: "", depth: "", notes: "",
  });

  const filtered = roomFilter === "all"
    ? measurements
    : measurements.filter(m => m.room === roomFilter);

  const handleAdd = () => {
    if (!newMeasurement.item) { toast.error("Item name is required"); return; }
    const m: Measurement = { ...newMeasurement, id: Date.now().toString() };
    const updated = [...measurements, m];
    setMeasurements(updated);
    saveMeasurements(updated);
    setNewMeasurement({ room: "lr", item: "", width: "", height: "", depth: "", notes: "" });
    setShowAdd(false);
    toast.success("Measurement added");
  };

  const handleDelete = (id: string) => {
    const updated = measurements.filter(m => m.id !== id);
    setMeasurements(updated);
    saveMeasurements(updated);
    toast.success("Measurement deleted");
  };

  const handleUpdate = (id: string, field: keyof Measurement, value: string) => {
    const updated = measurements.map(m => m.id === id ? { ...m, [field]: value } : m);
    setMeasurements(updated);
    saveMeasurements(updated);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-serif text-foreground">Measurements</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {measurements.length} measurements recorded
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={roomFilter}
            onChange={e => setRoomFilter(e.target.value)}
            className="rounded-lg border border-border bg-card px-3 py-2 text-sm"
          >
            <option value="all">All Rooms</option>
            {(Object.entries(ROOMS) as [Room, { label: string }][]).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            <Plus className="h-4 w-4" /> Add
          </button>
        </div>
      </div>

      {/* Add Form */}
      {showAdd && (
        <div className="rounded-xl border border-border bg-card p-4 shadow-warm-sm animate-in slide-in-from-top-2 duration-200">
          <h3 className="text-sm font-medium text-foreground mb-3">New Measurement</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Room</label>
              <select
                value={newMeasurement.room}
                onChange={e => setNewMeasurement(p => ({ ...p, room: e.target.value }))}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
              >
                {(Object.entries(ROOMS) as [Room, { label: string }][]).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Item</label>
              <input
                value={newMeasurement.item}
                onChange={e => setNewMeasurement(p => ({ ...p, item: e.target.value }))}
                placeholder="e.g., Window width"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Width (in)</label>
              <input
                value={newMeasurement.width}
                onChange={e => setNewMeasurement(p => ({ ...p, width: e.target.value }))}
                placeholder="0"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Height (in)</label>
              <input
                value={newMeasurement.height}
                onChange={e => setNewMeasurement(p => ({ ...p, height: e.target.value }))}
                placeholder="0"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Depth (in)</label>
              <input
                value={newMeasurement.depth}
                onChange={e => setNewMeasurement(p => ({ ...p, depth: e.target.value }))}
                placeholder="0"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Notes</label>
              <input
                value={newMeasurement.notes}
                onChange={e => setNewMeasurement(p => ({ ...p, notes: e.target.value }))}
                placeholder="Optional"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="flex gap-2 mt-3">
            <button onClick={handleAdd} className="px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90">
              Save
            </button>
            <button onClick={() => setShowAdd(false)} className="px-3 py-1.5 rounded-lg border border-border text-sm text-muted-foreground hover:bg-muted">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Measurements Table */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
            <Ruler className="h-7 w-7 text-muted-foreground" />
          </div>
          <p className="text-sm font-medium text-foreground">No measurements yet</p>
          <p className="text-xs text-muted-foreground mt-1">Add measurements for furniture, windows, doors, and walls</p>
          <button onClick={() => setShowAdd(true)} className="mt-3 text-sm text-primary hover:underline">
            Add your first measurement
          </button>
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Room</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Item</th>
                  <th className="text-center px-4 py-3 font-medium text-muted-foreground">W (in)</th>
                  <th className="text-center px-4 py-3 font-medium text-muted-foreground">H (in)</th>
                  <th className="text-center px-4 py-3 font-medium text-muted-foreground">D (in)</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Notes</th>
                  <th className="text-center px-4 py-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(m => (
                  <tr key={m.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 text-muted-foreground">
                      {ROOMS[m.room as Room]?.label || m.room}
                    </td>
                    <td className="px-4 py-3 font-medium text-foreground">
                      {editingId === m.id ? (
                        <input
                          value={m.item}
                          onChange={e => handleUpdate(m.id, "item", e.target.value)}
                          className="w-full rounded border border-border bg-background px-2 py-1 text-sm"
                        />
                      ) : m.item}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {editingId === m.id ? (
                        <input value={m.width} onChange={e => handleUpdate(m.id, "width", e.target.value)}
                          className="w-16 rounded border border-border bg-background px-2 py-1 text-sm text-center" />
                      ) : m.width || "—"}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {editingId === m.id ? (
                        <input value={m.height} onChange={e => handleUpdate(m.id, "height", e.target.value)}
                          className="w-16 rounded border border-border bg-background px-2 py-1 text-sm text-center" />
                      ) : m.height || "—"}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {editingId === m.id ? (
                        <input value={m.depth} onChange={e => handleUpdate(m.id, "depth", e.target.value)}
                          className="w-16 rounded border border-border bg-background px-2 py-1 text-sm text-center" />
                      ) : m.depth || "—"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {editingId === m.id ? (
                        <input value={m.notes} onChange={e => handleUpdate(m.id, "notes", e.target.value)}
                          className="w-full rounded border border-border bg-background px-2 py-1 text-sm" />
                      ) : m.notes || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => setEditingId(editingId === m.id ? null : m.id)}
                          className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                        >
                          {editingId === m.id ? <Check className="h-3.5 w-3.5" /> : <Edit3 className="h-3.5 w-3.5" />}
                        </button>
                        <button
                          onClick={() => handleDelete(m.id)}
                          className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:text-red-500 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
