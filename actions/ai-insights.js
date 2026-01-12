"use server";

import { getDashboardData } from "@/actions/dashboard";

export async function getSmartExpenseInsights() {
  const transactions = await getDashboardData();

  if (!transactions || transactions.length === 0) {
    return {
      insights: ["No transactions found yet. Start adding data to get insights."],
    };
  }

  let income = 0;
  let expense = 0;
  const categoryTotals = {};

  for (const tx of transactions) {
    const amount = Number(tx.amount);

    if (tx.type === "INCOME") {
      income += amount;
    }

    if (tx.type === "EXPENSE") {
      expense += amount;
      categoryTotals[tx.category] =
        (categoryTotals[tx.category] || 0) + amount;
    }
  }

  const savings = income - expense;
  const savingsRate =
    income > 0 ? ((savings / income) * 100).toFixed(1) : 0;

  // Highest expense category
  let topCategory = null;
  let topAmount = 0;

  for (const cat in categoryTotals) {
    if (categoryTotals[cat] > topAmount) {
      topCategory = cat;
      topAmount = categoryTotals[cat];
    }
  }

  // ✅ SMART INSIGHTS (DATA DRIVEN)
  const insights = [];

  insights.push(
    `Your total income is $${income.toFixed(2)} and total expenses are $${expense.toFixed(2)}.`
  );

  insights.push(
    `You are saving $${savings.toFixed(2)} this period (${savingsRate}% of your income).`
  );

  if (topCategory) {
    insights.push(
      `Most of your money is spent on "${topCategory}", totaling $${topAmount.toFixed(2)}.`
    );
  }

  if (savingsRate >= 30) {
    insights.push(
      "Excellent financial discipline! Consider investing surplus savings."
    );
  } else if (savingsRate >= 10) {
    insights.push(
      "You are doing well, but optimizing expenses could improve savings."
    );
  } else {
    insights.push(
      "Your expenses are high compared to income. Budget adjustments are recommended."
    );
  }

  return { insights };
}
