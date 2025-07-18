import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChartCardProps {
  title: string;
  children: React.ReactNode;
  stat?: string | number;
  trend?: "up" | "down" | "stable" | number;
  className?: string;
}

export function ChartCard({ title, children, stat, trend, className }: ChartCardProps) {
  const getTrendIcon = () => {
    if (typeof trend === "number") {
      if (trend > 0) return <TrendingUp className="h-4 w-4" />;
      if (trend < 0) return <TrendingDown className="h-4 w-4" />;
      return <Minus className="h-4 w-4" />;
    }
    
    switch (trend) {
      case "up":
        return <TrendingUp className="h-4 w-4" />;
      case "down":
        return <TrendingDown className="h-4 w-4" />;
      case "stable":
        return <Minus className="h-4 w-4" />;
      default:
        return null;
    }
  };

  const getTrendColor = () => {
    if (typeof trend === "number") {
      if (trend > 0) return "text-green-600 dark:text-green-400";
      if (trend < 0) return "text-red-600 dark:text-red-400";
      return "text-gray-600 dark:text-gray-400";
    }
    
    switch (trend) {
      case "up":
        return "text-green-600 dark:text-green-400";
      case "down":
        return "text-red-600 dark:text-red-400";
      case "stable":
        return "text-gray-600 dark:text-gray-400";
      default:
        return "";
    }
  };

  const getTrendValue = () => {
    if (typeof trend === "number") {
      const absValue = Math.abs(trend);
      const sign = trend > 0 ? "+" : trend < 0 ? "-" : "";
      return `${sign}${absValue.toFixed(1)}%`;
    }
    return null;
  };

  return (
    <Card className={cn("w-full", className)}>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            {title}
          </CardTitle>
          {(stat || trend !== undefined) && (
            <div className="flex items-center gap-2">
              {stat && (
                <Badge variant="secondary" className="text-sm font-medium">
                  {stat}
                </Badge>
              )}
              {trend !== undefined && (
                <div className={cn("flex items-center gap-1", getTrendColor())}>
                  {getTrendIcon()}
                  {getTrendValue() && (
                    <span className="text-sm font-medium">{getTrendValue()}</span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="w-full h-64">
          {children}
        </div>
      </CardContent>
    </Card>
  );
}