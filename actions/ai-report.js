"use server";

import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/prisma";

export async function getSmartExpenseInsights() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });
  if (!user) throw new Error("User not found");

  // Current month
  const start = new Date();
  start.setDate(1);
  start.setHours(0, 0, 0, 0);

  const expenses = await db.transaction.findMany({
    where: {
      userId: user.id,
      type: "EXPENSE",
      date: { gte: start },
    },
  });

  if (expenses.length === 0) {
    return {
      insights: [
        "No expenses recorded this month.",
        "Great opportunity to save money 💰",
      ],
    };
  }

  let total = 0;
  const categories = {};

  expenses.forEach((e) => {
    const amt = e.amount.toNumber();
    total += amt;
    categories[e.category] =
      (categories[e.category] || 0) + amt;
  });

  // Find highest category
  const topCategory = Object.entries(categories).sort(
    (a, b) => b[1] - a[1]
  )[0];

  const insights = [];

  insights.push(
    `💰 Total spending this month: ₹${total.toFixed(2)}`
  );

  insights.push(
    `📊 Highest spending category: ${topCategory[0]} (₹${topCategory[1].toFixed(
      2
    )})`
  );

  if (topCategory[1] / total > 0.4) {
    insights.push(
      `⚠️ ${topCategory[0]} takes more than 40% of your spending. Consider reducing it.`
    );
  } else {
    insights.push(
      `✅ Your spending is well distributed across categories.`
    );
  }

  insights.push(
    `💡 Tip: Saving just 10% next month means ₹${(
      total * 0.1
    ).toFixed(2)} saved.`
  );

  return { insights };
}
