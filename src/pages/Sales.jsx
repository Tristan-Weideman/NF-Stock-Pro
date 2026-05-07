import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Search, ShoppingCart, Upload } from "lucide-react";
import { format, parseISO } from "date-fns";
import RecordSaleDialog from "@/components/sales/RecordSaleDialog";
import BulkImportDialog from "@/components/sales/BulkImportDialog";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

const channelColors = {
  website: "bg-primary/10 text-primary",
  amazon: "bg-amber-100 text-amber-700",
  etsy: "bg-orange-100 text-orange-700",
  wholesale: "bg-blue-100 text-blue-700",
  manual: "bg-muted text-muted-foreground",
};

export default function Sales() {
  const [search, setSearch] = useState("");
  const [saleOpen, setSaleOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: sales = [], isLoading } = useQuery({
    queryKey: ["sales"],
    queryFn: () => base44.entities.Sale.list("-sale_date", 200),
  });

  const { data: products = [] } = useQuery({
    queryKey: ["products"],
    queryFn: () => base44.entities.Product.list("name"),
  });

  const createMutation = useMutation({
    mutationFn: async (saleData) => {
      await base44.entities.Sale.create(saleData);
      // Decrement product stock
      const product = products.find((p) => p.id === saleData.product_id);
      if (product) {
        await base44.entities.Product.update(product.id, {
          current_stock: Math.max(0, (product.current_stock || 0) - saleData.quantity),
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sales"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      setSaleOpen(false);
      toast.success("Sale recorded! Stock updated automatically.");
    },
  });

  const totalRevenue = sales.reduce((s, sale) => s + (sale.total_amount || 0), 0);
  const totalUnits = sales.reduce((s, sale) => s + (sale.quantity || 0), 0);

  const filtered = sales.filter(
    (s) =>
      s.product_name?.toLowerCase().includes(search.toLowerCase()) ||
      s.sku?.toLowerCase().includes(search.toLowerCase()) ||
      s.order_id?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold">Sales</h1>
          <p className="text-muted-foreground mt-1">Track sales across all channels</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setImportOpen(true)}>
            <Upload className="w-4 h-4 mr-2" />
            Bulk Import
          </Button>
          <Button onClick={() => setSaleOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Record Sale
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Total Sales</p>
          <p className="text-2xl font-heading font-bold mt-1">{sales.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Units Sold</p>
          <p className="text-2xl font-heading font-bold mt-1">{totalUnits.toLocaleString()}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Revenue</p>
          <p className="text-2xl font-heading font-bold mt-1">${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
        </Card>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search by product, SKU, or order..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {isLoading ? (
        <Skeleton className="h-64 rounded-xl" />
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <ShoppingCart className="w-12 h-12 mx-auto text-muted-foreground/30 mb-4" />
          <p className="text-lg font-heading font-semibold">No sales yet</p>
          <p className="text-muted-foreground text-sm mt-1">Record your first sale to get started</p>
        </div>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Order</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Channel</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((sale) => (
                  <TableRow key={sale.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium text-sm">{sale.product_name || "—"}</p>
                        <p className="text-xs text-muted-foreground">{sale.sku}</p>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{sale.order_id || "—"}</TableCell>
                    <TableCell className="font-semibold">{sale.quantity}</TableCell>
                    <TableCell className="font-semibold">${sale.total_amount?.toFixed(2)}</TableCell>
                    <TableCell>
                      <Badge className={channelColors[sale.channel] || channelColors.manual}>
                        {sale.channel || "manual"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {sale.sale_date ? format(parseISO(sale.sale_date), "MMM d, h:mm a") : "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}

      <RecordSaleDialog
        open={saleOpen}
        onOpenChange={setSaleOpen}
        onSubmit={(data) => createMutation.mutateAsync(data)}
        products={products}
      />
      <BulkImportDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        products={products}
        onImport={async (sales) => {
          for (const sale of sales) {
            await base44.entities.Sale.create(sale);
            const product = products.find((p) => p.id === sale.product_id);
            if (product) {
              await base44.entities.Product.update(product.id, {
                current_stock: Math.max(0, (product.current_stock || 0) - sale.quantity),
              });
            }
          }
          queryClient.invalidateQueries({ queryKey: ["sales"] });
          queryClient.invalidateQueries({ queryKey: ["products"] });
          toast.success(`${sales.length} sales imported successfully!`);
        }}
      />
    </div>
  );
}