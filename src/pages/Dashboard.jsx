import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Package, ShoppingCart, AlertTriangle, DollarSign } from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";
import LowStockTable from "@/components/dashboard/LowStockTable";
import SalesChart from "@/components/dashboard/SalesChart";
import CategorySalesChart from "@/components/dashboard/CategorySalesChart";
import RecentActivity from "@/components/dashboard/RecentActivity";
import { Skeleton } from "@/components/ui/skeleton";
import LowStockEmailAlert from "@/components/dashboard/LowStockEmailAlert";

export default function Dashboard() {
  const { data: products = [], isLoading: loadingProducts } = useQuery({
    queryKey: ["products"],
    queryFn: () => base44.entities.Product.list("-created_date"),
  });

  const { data: sales = [], isLoading: loadingSales } = useQuery({
    queryKey: ["sales"],
    queryFn: () => base44.entities.Sale.list("-sale_date", 100),
  });

  const { data: stockCounts = [], isLoading: loadingCounts } = useQuery({
    queryKey: ["stockCounts"],
    queryFn: () => base44.entities.StockCount.list("-count_date", 20),
  });

  const isLoading = loadingProducts || loadingSales || loadingCounts;

  const totalStock = products.reduce((sum, p) => sum + (p.current_stock || 0), 0);
  const lowStockCount = products.filter(
    (p) => p.current_stock <= (p.low_stock_threshold || 10) && p.status === "active"
  ).length;
  const totalRevenue = sales.reduce((sum, s) => sum + (s.total_amount || 0), 0);
  const totalUnitsSold = sales.reduce((sum, s) => sum + (s.quantity || 0), 0);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-72" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <LowStockEmailAlert products={products} />
      <div>
        <h1 className="text-3xl font-heading font-bold">NF Socks Dashboard</h1>
        <p className="text-muted-foreground mt-1">Your inventory at a glance — Est. in Cape Town</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Products" value={products.length} subtitle="Active SKUs" icon={Package} color="primary" />
        <StatCard title="Total Stock" value={totalStock.toLocaleString()} subtitle="Units in inventory" icon={Package} color="chart2" />
        <StatCard
          title="Low Stock"
          value={lowStockCount}
          subtitle="Products need attention"
          icon={AlertTriangle}
          color={lowStockCount > 0 ? "destructive" : "accent"}
        />
        <StatCard
          title="Revenue"
          value={`$${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
          subtitle={`${totalUnitsSold} units sold`}
          icon={DollarSign}
          color="accent"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SalesChart sales={sales} />
        <LowStockTable products={products} />
      </div>

      <CategorySalesChart sales={sales} products={products} />

      <RecentActivity sales={sales} stockCounts={stockCounts} />
    </div>
  );
}