import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, CheckCircle2 } from "lucide-react";

const CATEGORIES = [
  { value: "ankle", label: "Ankle" },
  { value: "crew", label: "Crew" },
  { value: "knee_high", label: "Knee High" },
  { value: "no_show", label: "No Show" },
  { value: "compression", label: "Compression" },
  { value: "novelty", label: "Novelty" },
];

const STATUSES = [
  { value: "active", label: "Active" },
  { value: "discontinued", label: "Discontinued" },
  { value: "out_of_stock", label: "Out of Stock" },
];

export default function BulkUpdateDialog({ open, onOpenChange, selectedProducts, onUpdate }) {
  const [fields, setFields] = useState({ category: "", status: "", price: "", low_stock_threshold: "" });
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const handleUpdate = async () => {
    setSaving(true);
    const updates = {};
    if (fields.category) updates.category = fields.category;
    if (fields.status) updates.status = fields.status;
    if (fields.price !== "") updates.price = Number(fields.price);
    if (fields.low_stock_threshold !== "") updates.low_stock_threshold = Number(fields.low_stock_threshold);
    await onUpdate(updates);
    setSaving(false);
    setDone(true);
  };

  const handleClose = () => {
    setFields({ category: "", status: "", price: "", low_stock_threshold: "" });
    setDone(false);
    onOpenChange(false);
  };

  const hasChanges = fields.category || fields.status || fields.price !== "" || fields.low_stock_threshold !== "";

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">Bulk Update Products</DialogTitle>
          <DialogDescription>
            Updating <span className="font-semibold text-foreground">{selectedProducts.length}</span> selected product{selectedProducts.length !== 1 ? "s" : ""}. Only filled fields will be changed.
          </DialogDescription>
        </DialogHeader>

        {done ? (
          <div className="flex flex-col items-center gap-3 py-6">
            <CheckCircle2 className="w-10 h-10 text-green-500" />
            <p className="font-semibold text-green-700">{selectedProducts.length} products updated!</p>
            <Button onClick={handleClose}>Done</Button>
          </div>
        ) : (
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={fields.category} onValueChange={(v) => setFields((f) => ({ ...f, category: v }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Leave unchanged" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={fields.status} onValueChange={(v) => setFields((f) => ({ ...f, status: v }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Leave unchanged" />
                </SelectTrigger>
                <SelectContent>
                  {STATUSES.map((s) => (
                    <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Price ($)</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                placeholder="Leave unchanged"
                value={fields.price}
                onChange={(e) => setFields((f) => ({ ...f, price: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label>Low Stock Threshold</Label>
              <Input
                type="number"
                min="0"
                placeholder="Leave unchanged"
                value={fields.low_stock_threshold}
                onChange={(e) => setFields((f) => ({ ...f, low_stock_threshold: e.target.value }))}
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={handleClose}>Cancel</Button>
              <Button onClick={handleUpdate} disabled={!hasChanges || saving}>
                {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Update {selectedProducts.length} Product{selectedProducts.length !== 1 ? "s" : ""}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}