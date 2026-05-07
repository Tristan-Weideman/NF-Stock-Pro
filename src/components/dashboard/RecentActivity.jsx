import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ShoppingCart, ClipboardCheck } from "lucide-react";
import { format, parseISO } from "date-fns";

export default function RecentActivity({ sales, stockCounts }) {
  const activities = [
    ...sales.slice(0, 5).map((s) => ({
      type: "sale",
      label: `${s.quantity}x ${s.product_name || "Product"}`,
      detail: `$${s.total_amount?.toFixed(2)} via ${s.channel || "website"}`,
      date: s.sale_date || s.created_date,
    })),
    ...stockCounts.slice(0, 5).map((sc) => ({
      type: "count",
      label: `Count: ${sc.product_name || "Product"}`,
      detail: `Counted ${sc.counted_quantity} (variance: ${sc.variance >= 0 ? "+" : ""}${sc.variance || 0})`,
      date: sc.count_date || sc.created_date,
    })),
  ]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 8);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading text-lg">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        {activities.length === 0 ? (
          <p className="text-sm text-muted-foreground">No activity yet.</p>
        ) : (
          <div className="space-y-3">
            {activities.map((a, i) => (
              <div key={i} className="flex items-start gap-3">
                <div
                  className={`mt-0.5 p-2 rounded-lg ${
                    a.type === "sale" ? "bg-primary/10 text-primary" : "bg-secondary text-secondary-foreground"
                  }`}
                >
                  {a.type === "sale" ? <ShoppingCart className="w-3.5 h-3.5" /> : <ClipboardCheck className="w-3.5 h-3.5" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{a.label}</p>
                  <p className="text-xs text-muted-foreground">{a.detail}</p>
                </div>
                <p className="text-xs text-muted-foreground whitespace-nowrap">
                  {a.date ? format(parseISO(a.date), "MMM d") : "—"}
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}