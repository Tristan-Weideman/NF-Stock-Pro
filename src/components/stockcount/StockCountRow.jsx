import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default function StockCountRow({ product, value, onChange }) {
  const variance = value !== "" ? parseInt(value) - (product.current_stock || 0) : null;

  return (
    <div className="flex items-center gap-4 p-4 rounded-xl bg-card border hover:shadow-sm transition-shadow">
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm truncate">{product.name}</p>
        <p className="text-xs text-muted-foreground">{product.sku} · {product.size} · {product.color || "—"}</p>
      </div>
      <div className="text-right mr-4">
        <p className="text-xs text-muted-foreground">System</p>
        <p className="font-heading font-semibold">{product.current_stock || 0}</p>
      </div>
      <div className="w-24">
        <Input
          type="number"
          min="0"
          placeholder="Count"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="text-center font-semibold"
        />
      </div>
      <div className="w-20 text-right">
        {variance !== null && (
          <Badge
            variant={variance === 0 ? "secondary" : "destructive"}
            className={variance === 0 ? "" : variance > 0 ? "bg-green-100 text-green-700 border-green-200" : ""}
          >
            {variance >= 0 ? "+" : ""}{variance}
          </Badge>
        )}
      </div>
    </div>
  );
}