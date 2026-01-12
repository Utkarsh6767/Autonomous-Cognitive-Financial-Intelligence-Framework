"use client";

import { useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles } from "lucide-react";
import useFetch from "@/hooks/use-fetch";
import { getSmartExpenseInsights } from "@/actions/ai-report";

export default function AIInsightsCard() {
  const { fn, data, loading } = useFetch(getSmartExpenseInsights);

  useEffect(() => {
    fn();
  }, []);

  return (
    <Card className="bg-gradient-to-br from-indigo-50 to-white">
      <CardContent className="p-6 space-y-3">
        <div className="flex items-center gap-2 text-indigo-600">
          <Sparkles />
          <h3 className="font-semibold text-lg">
            Smart Expense Insights
          </h3>
        </div>

        {loading && (
          <p className="text-sm text-muted-foreground">
            Analyzing your financial data...
          </p>
        )}

        {data?.insights?.map((line, i) => (
          <p key={i} className="text-gray-700 text-sm">
            • {line}
          </p>
        ))}
      </CardContent>
    </Card>
  );
}
