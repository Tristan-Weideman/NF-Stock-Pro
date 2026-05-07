import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";

export default function LowStockTable({ products }) {
  const lowStock = products
    .filter((p) => p.current_stock <= (p.low_stock_threshold || 10) && p.status === "active")
    .sort((a, b) => a.current_stock - b.current_stock)
    .slice(0, 8);

  if (lowStock.length === 0) {
    return (
      <Card className="border-green-200 bg-green-50">
        <CardHeader className="pb-3">
          <CardTitle className="font-heading text-lg flex items-center gap-2 text-green-700">
            <CheckCircle2 className="w-5 h-5" />
            Low Stock Alerts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-green-600 text-sm">All products are well-stocked! 🎉</p>
        </CardContent>
      </Card>
    );
  }

  const outOfStock = lowStock.filter((p) => p.current_stock === 0);
  const critical = lowStock.filter((p) => p.current_stock > 0 && p.current_stock <= Math.ceil((p.low_stock_threshold || 10) / 2));
  const low = lowStock.filter((p) => p.current_stock > Math.ceil((p.low_stock_threshold || 10) / 2));

  return (
    <Card className="border-red-200">
      <CardHeader className="pb-3 bg-red-50 rounded-t-xl border-b border-red-100">
        <CardTitle className="font-heading text-lg flex items-center gap-2 text-red-700">
          <AlertTriangle className="w-5 h-5 animate-pulse" />
          Low Stock Alerts
          <Badge variant="destructive" className="ml-2">{lowStock.length} item{lowStock.length > 1 ? "s" : ""}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="space-y-2">
          {lowStock.map((product) => {
            const threshold = product.low_stock_threshold || 10;
            const isOut = product.current_stock === 0;
            const isCritical = !isOut && product.current_stock <= Math.ceil(threshold / 2);

            return (
              <Link
                to="/products"
                key={product.id}
                className={`flex items-center justify-between p-3 rounded-xl transition-colors border ${
                  isOut
                    ? "bg-red-50 border-red-200 hover:bg-red-100"
                    : isCritical
                    ? "bg-orange-50 border-orange-200 hover:bg-orange-100"
                    : "bg-yellow-50 border-yellow-200 hover:bg-yellow-100"
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${isOut ? "bg-red-500" : isCritical ? "bg-orange-500" : "bg-yellow-500"}`} />
                  <div>
                    <p className="font-medium text-sm">{product.name}</p>
                    <p className="text-xs text-muted-foreground">{product.sku} · Size {product.size}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-bold text-sm ${isOut ? "text-red-600" : isCritical ? "text-orange-600" : "text-yellow-700"}`}>
                    {isOut ? "OUT OF STOCK" : `${product.current_stock} left`}
                  </p>
                  <p className="text-xs text-muted-foreground">threshold: {threshold}</p>
                </div>
              </Link>
            );
          })}
        </div>
        {outOfStock.length > 0 && (
          <p className="mt-3 text-xs text-red-600 font-medium">⚠ {outOfStock.length} product{outOfStock.length > 1 ? "s" : ""} out of stock — restock urgently</p>
        )}
      </CardContent>
    </Card>
  );
}