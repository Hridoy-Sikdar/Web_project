import { useState } from "react";
import { AlertTriangle, Plus, X, Pencil, Check } from "lucide-react";

const CATEGORIES = ['FOOD', 'MEDICINE', 'SHELTER', 'RESCUE', 'OTHER'];

export function ResourceInventory({ resources, lowStock, onAllocate, onCreateResource, onUpdateResource, requestOptions }) {
  const [showAllocate, setShowAllocate] = useState(null);
  const [allocQty, setAllocQty] = useState('');
  const [allocRequest, setAllocRequest] = useState('');
  const [allocating, setAllocating] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editQty, setEditQty] = useState('');
  const [editThresh, setEditThresh] = useState('');
  const [addForm, setAddForm] = useState({ name: '', category: 'FOOD', quantity: '', unit: '', low_stock_threshold: '10' });
  const [adding, setAdding] = useState(false);
  const [savingId, setSavingId] = useState(null);

  if (!resources) return null;

  const handleAllocate = async (resource) => {
    if (!allocQty || !allocRequest) return;
    setAllocating(true);
    try {
      await onAllocate({ resource_id: resource.id, request_id: allocRequest, quantity: parseInt(allocQty, 10) });
      setShowAllocate(null);
      setAllocQty('');
      setAllocRequest('');
    } catch (e) {
      alert(e.message);
    } finally {
      setAllocating(false);
    }
  };

  const handleAdd = async () => {
    if (!addForm.name || !addForm.quantity || !addForm.unit) return;
    setAdding(true);
    try {
      await onCreateResource({
        name: addForm.name,
        category: addForm.category,
        quantity: parseInt(addForm.quantity, 10),
        unit: addForm.unit,
        low_stock_threshold: parseInt(addForm.low_stock_threshold, 10) || 10,
      });
      setShowAdd(false);
      setAddForm({ name: '', category: 'FOOD', quantity: '', unit: '', low_stock_threshold: '10' });
    } catch (e) {
      alert(e.message);
    } finally {
      setAdding(false);
    }
  };

  const startEdit = (res) => {
    setEditingId(res.id);
    setEditQty(String(res.quantity));
    setEditThresh(String(res.low_stock_threshold));
  };

  const saveEdit = async (id) => {
    setSavingId(id);
    try {
      await onUpdateResource(id, {
        quantity: parseInt(editQty, 10),
        low_stock_threshold: parseInt(editThresh, 10),
      });
      setEditingId(null);
    } catch (e) {
      alert(e.message);
    } finally {
      setSavingId(null);
    }
  };

  const inputCls = "w-full text-xs px-3 py-2 rounded-lg border border-border bg-background text-foreground outline-none focus:border-primary font-['Inter']";

  return (
    <div className="space-y-4 text-foreground">
      <div className="flex items-center justify-between">
        <h3 className="font-['Outfit'] font-semibold text-foreground text-lg">Resource Inventory</h3>
        <div className="flex items-center gap-2">
          {lowStock > 0 && (
            <span className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400">
              <AlertTriangle size={16} /> {lowStock} critically low
            </span>
          )}
          <button onClick={() => setShowAdd(true)}
            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-all cursor-pointer">
            <Plus size={15} /> Add Resource
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-3">
        {resources.map(res => {
          const pct = res.low_stock_threshold > 0
            ? Math.min(100, (res.quantity / res.low_stock_threshold) * 100)
            : 100;
          const low = res.quantity <= res.low_stock_threshold;
          const mid = res.quantity <= res.low_stock_threshold * 2 && !low;
          const barBg = low ? "bg-red-500" : mid ? "bg-amber-400" : "bg-emerald-400";
          const isEditing = editingId === res.id;
          return (
            <div key={res.id} className={`rounded-2xl p-5 border bg-card shadow-xs transition-colors ${
              low ? "border-red-500/30" : "border-border"
            }`}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-base font-semibold text-foreground">{res.name}</p>
                  <p className="font-mono text-xs mt-0.5 text-muted-foreground capitalize">{res.category.toLowerCase()}</p>
                </div>
                <div className="flex items-center gap-2">
                  {low && (
                    <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-red-500/15 text-red-400 border border-red-500/30">
                      LOW STOCK
                    </span>
                  )}
                  {!isEditing ? (
                    <button onClick={() => startEdit(res)}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-all cursor-pointer">
                      <Pencil size={14} />
                    </button>
                  ) : (
                    <div className="flex gap-1">
                      <button onClick={() => saveEdit(res.id)} disabled={savingId === res.id}
                        className="p-1.5 rounded-lg text-emerald-400 hover:bg-emerald-500/10 transition-all cursor-pointer disabled:opacity-50">
                        <Check size={14} />
                      </button>
                      <button onClick={() => setEditingId(null)}
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-all cursor-pointer">
                        <X size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-baseline gap-2 mb-3">
                {isEditing ? (
                  <div className="flex items-center gap-2 flex-1">
                    <input type="number" min="0" value={editQty} onChange={e => setEditQty(e.target.value)}
                      className={`${inputCls} w-20`} />
                    <span className="text-xs text-muted-foreground">{res.unit}</span>
                    <span className="text-xs text-muted-foreground">threshold:</span>
                    <input type="number" min="0" value={editThresh} onChange={e => setEditThresh(e.target.value)}
                      className={`${inputCls} w-16`} />
                  </div>
                ) : (
                  <>
                    <span className={`font-mono font-black text-lg ${low ? "text-red-400" : mid ? "text-amber-400" : "text-emerald-400"}`}>{res.quantity}</span>
                    <span className="font-mono text-xs text-muted-foreground">/{res.unit} (threshold: {res.low_stock_threshold})</span>
                  </>
                )}
              </div>
              <div className="h-2 rounded-full overflow-hidden mb-3 bg-muted">
                <div className={`h-full rounded-full transition-all ${barBg}`} style={{ width: `${Math.min(100, pct)}%` }} />
              </div>
              <div className="flex items-center justify-between">
                <span className={`text-xs font-mono font-semibold ${low ? "text-red-400" : mid ? "text-amber-400" : "text-emerald-400"}`}>{res.quantity} {res.unit} remaining</span>
                <button onClick={() => setShowAllocate(res)}
                  className="text-xs font-bold text-primary hover:opacity-80 transition-opacity cursor-pointer flex items-center gap-1">
                  <Plus size={14} /> Allocate
                </button>
              </div>

              {showAllocate && showAllocate.id === res.id && (
                <div className="mt-4 p-4 rounded-xl border border-primary/30 bg-primary/5">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Allocate {res.name}</p>
                    <button onClick={() => { setShowAllocate(null); setAllocQty(''); setAllocRequest(''); }}
                      className="text-muted-foreground hover:text-foreground cursor-pointer">
                      <X size={14} />
                    </button>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs text-muted-foreground font-medium block mb-1">Request</label>
                      <select value={allocRequest} onChange={e => setAllocRequest(e.target.value)}
                        className="w-full text-xs px-3 py-2 rounded-lg border border-border bg-background text-foreground">
                        <option value="">Select request...</option>
                        {(requestOptions || []).map(r => (
                          <option key={r.id} value={r.id}>#{r.id.slice(0, 8)} - {r.need_type} ({r.location.slice(0, 20)})</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground font-medium block mb-1">Quantity</label>
                      <input type="number" min="1" max={res.quantity} value={allocQty} onChange={e => setAllocQty(e.target.value)}
                        className="w-full text-xs px-3 py-2 rounded-lg border border-border bg-background text-foreground" />
                    </div>
                    <button onClick={() => handleAllocate(res)} disabled={allocating || !allocQty || !allocRequest}
                      className="w-full text-xs font-bold py-2 rounded-lg bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50 transition-all cursor-pointer">
                      {allocating ? 'Allocating...' : 'Confirm Allocation'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4 bg-background/80 backdrop-blur-md">
          <div className="w-full md:max-w-lg max-h-[90vh] overflow-y-auto rounded-t-2xl md:rounded-2xl border border-border bg-card shadow-2xl text-foreground">
            <div className="flex items-center justify-between p-5 border-b border-border sticky top-0 z-10 bg-card">
              <div>
                <h3 className="font-['Outfit'] font-semibold text-lg text-foreground">Add Resource</h3>
                <p className="text-xs mt-0.5 text-muted-foreground font-medium">Add a new inventory item</p>
              </div>
              <button onClick={() => setShowAdd(false)} className="p-2 rounded-lg hover:bg-muted/60 text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <div className="p-5 space-y-5">
              <div>
                <label className="text-xs font-mono font-semibold uppercase tracking-[0.15em] mb-2 block text-muted-foreground">Name</label>
                <input type="text" placeholder="e.g. Bottled Water" value={addForm.name} onChange={e => setAddForm({ ...addForm, name: e.target.value })}
                  className={`${inputCls} py-2.5`} />
              </div>
              <div>
                <label className="text-xs font-mono font-semibold uppercase tracking-[0.15em] mb-2 block text-muted-foreground">Category</label>
                <div className="flex gap-2 flex-wrap">
                  {CATEGORIES.map(c => (
                    <button key={c} onClick={() => setAddForm({ ...addForm, category: c })}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer capitalize ${
                        addForm.category === c
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-background text-muted-foreground hover:text-foreground"
                      }`}>
                      {c.toLowerCase()}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-mono font-semibold uppercase tracking-[0.15em] mb-2 block text-muted-foreground">Quantity</label>
                  <input type="number" min="0" placeholder="0" value={addForm.quantity} onChange={e => setAddForm({ ...addForm, quantity: e.target.value })}
                    className={`${inputCls} py-2.5`} />
                </div>
                <div>
                  <label className="text-xs font-mono font-semibold uppercase tracking-[0.15em] mb-2 block text-muted-foreground">Unit</label>
                  <input type="text" placeholder="e.g. bottles, kits" value={addForm.unit} onChange={e => setAddForm({ ...addForm, unit: e.target.value })}
                    className={`${inputCls} py-2.5`} />
                </div>
              </div>
              <div>
                <label className="text-xs font-mono font-semibold uppercase tracking-[0.15em] mb-2 block text-muted-foreground">Low Stock Threshold</label>
                <input type="number" min="0" value={addForm.low_stock_threshold} onChange={e => setAddForm({ ...addForm, low_stock_threshold: e.target.value })}
                  className={`${inputCls} py-2.5`} />
              </div>
              <button onClick={handleAdd} disabled={adding || !addForm.name || !addForm.quantity || !addForm.unit}
                className="w-full font-bold py-3 rounded-xl text-sm transition-all hover:opacity-90 bg-primary text-primary-foreground shadow-md cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                {adding ? 'Adding...' : 'Add Resource'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
