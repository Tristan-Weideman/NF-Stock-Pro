import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const channels = [
  { value: "website", label: "Website" },
  { value: "amazon", label: "Amazon" },
  { value: "etsy", label: "Etsy" },
  { value: "wholesale", label: "Wholesale" },
  { value: "manual", label: "Manual" },
];

export default function RecordSaleDialog({ open, onOpenChange, onSubmit, products }) {
  const [form, setForm] = useState({
    product_id: "",
    quantity: 1,
    channel: "website",
    order_id: "",
  });
  const [saving, setSaving] = useState(false);

  const selectedProduct = products.find((p) => p.id === form.product_id);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedProduct) return;
    setSaving(true);
    await onSubmit({
      product_id: form.product_id,
      product_name: selectedProduct.name,
      sku: selectedProduct.sku,
      quantity: parseInt(form.quantity),
      unit_price: selectedProduct.price,
      total_amount: selectedProduct.price * parseInt(form.quantity),
      order_id: form.order_id || `ORD-${Date.now()}`,
      sale_date: new Date().toISOString(),
      channel: form.channel,
    });
    setSaving(false);
    setForm({ product_id: "", quantity: 1, channel: "website", order_id: "" });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading">Record Sale</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Product</Label>
            <Select value={form.product_id} onValueChange={(v) => setForm((prev) => ({ ...prev, product_id: v }))}>
              <SelectTrigger><SelectValue placeholder="Select a sock..." /></SelectTrigger>
              <SelectContent>
                {products.filter((p) => p.status === "active").map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name} ({p.sku}) — {p.current_stock} in stock
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Quantity</Label>
              <Input
                type="number"
                min="1"
                max={selectedProduct?.current_stock || 999}
                value={form.quantity}
                onChange={(e) => setForm((prev) => ({ ...prev, quantity: e.target.value }))}
                required
              />
            </div>
            <div>
              <Label>Channel</Label>
              <Select value={form.channel} onValueChange={(v) => setForm((prev) => ({ ...prev, channel: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {channels.map((c) => (
                    <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label>Order ID (optional)</Label>
            <Input value={form.order_id} onChange={(e) => setForm((prev) => ({ ...prev, order_id: e.target.value }))} placeholder="ORD-12345" />
          </div>
          {selectedProduct && (
            <div className="p-3 rounded-xl bg-muted/50 text-sm">
              <p>Unit price: <strong>${selectedProduct.price?.toFixed(2)}</strong></p>
              <p>Total: <strong>${(selectedProduct.price * parseInt(form.quantity || 0)).toFixed(2)}</strong></p>
            </div>
          )}
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={saving || !form.product_id}>
              {saving ? "Recording..." : "Record Sale"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}