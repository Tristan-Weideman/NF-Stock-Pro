import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { ClipboardCheck, Save, Search, Calendar } from "lucide-react";
import { format } from "date-fns";
import StockCountRow from "@/components/stockcount/StockCountRow";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

export default function StockCount() {
  const [counts, setCounts] = useState({});
  const [notes, setNotes] = useState({});
  const [search, setSearch] = useState("");
  const [countDate, setCountDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const queryClient = useQueryClient();

  const { data: products = [], isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: () => base44.entities.Product.list("name"),
  });

  const { data: recentCounts = [] } = useQuery({
    queryKey: ["stockCounts"],
    queryFn: () => base44.entities.StockCount.list("-count_date", 20),
  });

  const submitMutation = useMutation({
    mutationFn: async () => {
      const entries = Object.entries(counts).filter(([_, val]) => val !== "");
      const countRecords = entries.map(([productId, counted]) => {
        const product = products.find((p) => p.id === productId);
        const countedQty = parseInt(counted);
        return {
          product_id: productId,
          product_name: product?.name || "",
          sku: product?.sku || "",
          counted_quantity: countedQty,
          system_quantity: product?.current_stock || 0,
          variance: countedQty - (product?.current_stock || 0),
          count_date: countDate,
          notes: notes[productId] || "",
        };
      });

      await base44.entities.StockCount.bulkCreate(countRecords);

      // Update product stock levels
      for (const record of countRecords) {
        await base44.entities.Product.update(record.product_id, {
          current_stock: record.counted_quantity,
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["stockCounts"] });
      setCounts({});
      setNotes({});
      toast.success(`Stock count saved! ${Object.keys(counts).length} products updated.`);
    },
  });

  const countedCount = Object.values(counts).filter((v) => v !== "").length;

  const filtered = products
    .filter((p) => p.status === "active")
    .filter(
      (p) =>
        p.name?.toLowerCase().includes(search.toLowerCase()) ||
        p.sku?.toLowerCase().includes(search.toLowerCase())
    );

  const dayOfWeek = new Date(countDate).getDay();
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold">Stock Count</h1>
          <p className="text-muted-foreground mt-1">Manual weekend inventory count</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-muted-foreground" />
            <Input
              type="date"
              value={countDate}
              onChange={(e) => setCountDate(e.target.value)}
              className="w-auto"
            />
          </div>
          {!isWeekend && (
            <Badge variant="outline" className="text-amber-600 border-amber-300 bg-amber-50">
              Not a weekend
            </Badge>
          )}
        </div>
      </div>

      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <ClipboardCheck className="w-5 h-5 text-primary" />
            <div>
              <p className="font-medium text-sm">
                {countedCount} of {filtered.length} products counted
              </p>
              <p className="text-xs text-muted-foreground">Enter physical count for each product</p>
            </div>
          </div>
          <Button onClick={() => submitMutation.mutate()} disabled={countedCount === 0 || submitMutation.isPending}>
            <Save className="w-4 h-4 mr-2" />
            {submitMutation.isPending ? "Saving..." : `Save Count (${countedCount})`}
          </Button>
        </CardContent>
      </Card>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((product) => (
            <StockCountRow
              key={product.id}
              product={product}
              value={counts[product.id] || ""}
              onChange={(val) => setCounts((prev) => ({ ...prev, [product.id]: val }))}
            />
          ))}
        </div>
      )}

      {recentCounts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-lg">Recent Counts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {recentCounts.slice(0, 10).map((sc) => (
                <div key={sc.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div>
                    <p className="text-sm font-medium">{sc.product_name || sc.sku}</p>
                    <p className="text-xs text-muted-foreground">
                      {sc.count_date ? format(new Date(sc.count_date), "MMM d, yyyy") : "—"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm">Counted: <strong>{sc.counted_quantity}</strong></span>
                    <Badge
                      variant={sc.variance === 0 ? "secondary" : "destructive"}
                      className={sc.variance > 0 ? "bg-green-100 text-green-700" : ""}
                    >
                      {sc.variance >= 0 ? "+" : ""}{sc.variance}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}