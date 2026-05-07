import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";

const categoryLabels = {
  ankle: "Ankle",
  crew: "Crew",
  knee_high: "Knee High",
  no_show: "No Show",
  compression: "Compression",
  novelty: "Novelty",
};

export default function ProductCard({ product, onEdit, onDelete }) {
  const isLow = product.current_stock <= (product.low_stock_threshold || 10);
  const isOut = product.current_stock === 0;

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 group">
      <div className="aspect-[4/3] bg-muted/50 relative overflow-hidden">
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl">🧦</div>
        )}
        <div className="absolute top-3 left-3 flex gap-1.5">
          <Badge variant="secondary" className="text-xs">{categoryLabels[product.category] || product.category}</Badge>
          <Badge variant="secondary" className="text-xs">{product.size}</Badge>
        </div>
        {isOut && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <Badge variant="destructive" className="text-sm px-4 py-1">Out of Stock</Badge>
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-heading font-semibold text-sm truncate">{product.name}</h3>
            <p className="text-xs text-muted-foreground">{product.sku}</p>
          </div>
          <p className="font-heading font-bold text-sm whitespace-nowrap">${product.price?.toFixed(2)}</p>
        </div>
        <div className="flex items-center justify-between mt-3">
          <div>
            <p className={`text-sm font-semibold ${isOut ? "text-destructive" : isLow ? "text-amber-500" : "text-foreground"}`}>
              {product.current_stock} in stock
            </p>
            {product.color && <p className="text-xs text-muted-foreground">{product.color}</p>}
          </div>
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onEdit(product)}>
              <Pencil className="w-3.5 h-3.5" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => onDelete(product)}>
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}