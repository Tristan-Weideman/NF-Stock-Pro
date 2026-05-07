import { useMemo } from "react";
import { subDays, format, parseISO, isAfter } from "date-fns";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const CATEGORIES = ["ankle", "crew", "knee_high", "no_show", "compression", "novelty"];
const CATEGORY_LABELS = {
  ankle: "Ankle", crew: "Crew", knee_high: "Knee High",
  no_show: "No Show", compression: "Compression", novelty: "Novelty",
};
const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))", "hsl(var(--chart-5))", "hsl(215 60% 55%)"];

export default function CategorySalesChart({ sales, products }) {
  const data = useMemo(() => {
    const cutoff = subDays(new Date(), 30);
    const productCategoryMap = Object.fromEntries(products.map((p) => [p.id, p.category]));

    const days = Array.from({ length: 30 }, (_, i) => {
      const d = subDays(new Date(), 29 - i);
      const key = format(d, "MMM d");
      const entry = { date: key };
      CATEGORIES.forEach((c) => (entry[c] = 0));
      return entry;
    });

    const dayIndex = Object.fromEntries(days.map((d, i) => [d.date, i]));

    sales.forEach((sale) => {
      if (!sale.sale_date) return;
      const date = parseISO(sale.sale_date);
      if (!isAfter(date, cutoff)) return;
      const category = productCategoryMap[sale.product_id];
      if (!category) return;
      const key = format(date, "MMM d");
      if (dayIndex[key] === undefined) return;
      days[dayIndex[key]][category] = (days[dayIndex[key]][category] || 0) + (sale.total_amount || 0);
    });

    return days;
  }, [sales, products]);

  const activeCategories = CATEGORIES.filter((c) => data.some((d) => d[c] > 0));

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-heading font-semibold">Sales by Category — Last 30 Days</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
            <defs>
              {activeCategories.map((cat, i) => (
                <linearGradient key={cat} id={`grad-${cat}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS[CATEGORIES.indexOf(cat) % COLORS.length]} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={COLORS[CATEGORIES.indexOf(cat) % COLORS.length]} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
              tickLine={false}
              interval={6}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `$${v}`}
            />
            <Tooltip
              contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }}
              formatter={(value, name) => [`$${Number(value).toFixed(2)}`, CATEGORY_LABELS[name] || name]}
            />
            <Legend formatter={(name) => CATEGORY_LABELS[name] || name} wrapperStyle={{ fontSize: 12 }} />
            {activeCategories.map((cat, i) => (
              <Area
                key={cat}
                type="monotone"
                dataKey={cat}
                stroke={COLORS[CATEGORIES.indexOf(cat) % COLORS.length]}
                strokeWidth={2}
                fill={`url(#grad-${cat})`}
                stackId="1"
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
        {activeCategories.length === 0 && (
          <p className="text-center text-sm text-muted-foreground py-8">No sales data in the last 30 days</p>
        )}
      </CardContent>
    </Card>
  );
}