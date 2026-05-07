import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { format, subDays, parseISO, startOfDay } from "date-fns";

export default function SalesChart({ sales }) {
  const last14Days = Array.from({ length: 14 }, (_, i) => {
    const date = subDays(new Date(), 13 - i);
    const dayStr = format(date, "yyyy-MM-dd");
    const daySales = sales.filter((s) => {
      const saleDate = s.sale_date ? format(startOfDay(parseISO(s.sale_date)), "yyyy-MM-dd") : null;
      return saleDate === dayStr;
    });
    return {
      date: format(date, "MMM d"),
      units: daySales.reduce((sum, s) => sum + (s.quantity || 0), 0),
      revenue: daySales.reduce((sum, s) => sum + (s.total_amount || 0), 0),
    };
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading text-lg">Sales (Last 14 Days)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={last14Days}>
              <defs>
                <linearGradient id="colorUnits" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(270, 70%, 55%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(270, 70%, 55%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid hsl(270, 15%, 90%)",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                }}
                formatter={(value, name) =>
                  name === "revenue" ? [`$${value.toFixed(2)}`, "Revenue"] : [value, "Units Sold"]
                }
              />
              <Area
                type="monotone"
                dataKey="units"
                stroke="hsl(270, 70%, 55%)"
                strokeWidth={2}
                fill="url(#colorUnits)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}