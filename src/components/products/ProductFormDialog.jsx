import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const categories = [
  { value: "ankle", label: "Ankle" },
  { value: "crew", label: "Crew" },
  { value: "knee_high", label: "Knee High" },
  { value: "no_show", label: "No Show" },
  { value: "compression", label: "Compression" },
  { value: "novelty", label: "Novelty" },
];

const sizes = ["XS", "S", "M", "L", "XL"];

export default function ProductFormDialog({ open, onOpenChange, onSubmit, product }) {
  const [form, setForm] = useState(
    product || {
      name: "",
      sku: "",
      category: "crew",
      color: "",
      size: "M",
      price: "",
      cost: "",
      current_stock: 0,
      low_stock_threshold: 10,
      image_url: "",
      status: "active",
    }
  );
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    await onSubmit({
      ...form,
      price: parseFloat(form.price) || 0,
      cost: parseFloat(form.cost) || 0,
      current_stock: parseInt(form.current_stock) || 0,
      low_stock_threshold: parseInt(form.low_stock_threshold) || 10,
    });
    setSaving(false);
  };

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-heading">{product ? "Edit Product" : "Add New Sock"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Label>Product Name</Label>
              <Input value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Funky Flamingo Crew" required />
            </div>
            <div>
              <Label>SKU</Label>
              <Input value={form.sku} onChange={(e) => update("sku", e.target.value)} placeholder="FK-FLM-CRW-M" required />
            </div>
            <div>
              <Label>Category</Label>
              <Select value={form.category} onValueChange={(v) => update("category", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Color/Pattern</Label>
              <Input value={form.color} onChange={(e) => update("color", e.target.value)} placeholder="Pink Flamingo" />
            </div>
            <div>
              <Label>Size</Label>
              <Select value={form.size} onValueChange={(v) => update("size", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {sizes.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Retail Price ($)</Label>
              <Input type="number" step="0.01" value={form.price} onChange={(e) => update("price", e.target.value)} required />
            </div>
            <div>
              <Label>Cost Price ($)</Label>
              <Input type="number" step="0.01" value={form.cost} onChange={(e) => update("cost", e.target.value)} />
            </div>
            <div>
              <Label>Current Stock</Label>
              <Input type="number" value={form.current_stock} onChange={(e) => update("current_stock", e.target.value)} />
            </div>
            <div>
              <Label>Low Stock Threshold</Label>
              <Input type="number" value={form.low_stock_threshold} onChange={(e) => update("low_stock_threshold", e.target.value)} />
            </div>
            <div className="col-span-2">
              <Label>Image URL</Label>
              <Input value={form.image_url} onChange={(e) => update("image_url", e.target.value)} placeholder="https://..." />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? "Saving..." : product ? "Update" : "Add Product"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}