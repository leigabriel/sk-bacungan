"use client";

import { useState } from "react";
import { BarList, Donut, SeriesChart } from "@/components/charts/Charts";
import { T } from "@/components/T";
import { fiscalYears, MONTHS, summarize, sum } from "@/lib/finance";
import { money, shortMoney } from "@/lib/format";
import type { Finances } from "@/lib/records";

/** Totals and charts for a chosen fiscal year, shared by site and dashboard. */
export function FinanceSummary({ data }: { data: Finances }) {
  const years = fiscalYears(data.budgets, data.transactions);
  const [chosen, setChosen] = useState<number | null>(null);
  const year = chosen && years.includes(chosen) ? chosen : years[0];

  if (year === undefined) {
    return (
      <p className="state">
        <T
          tl="Wala pang nailathalang tala ng pananalapi."
          en="No financial records have been published yet."
        />
      </p>
    );
  }

  const figures = summarize(
    year,
    data.budgets,
    data.allocations,
    data.transactions,
  );
  const trend = [...years].reverse().map((item) =>
    summarize(item, data.budgets, data.allocations, data.transactions),
  );
  const cards = [
    ["Annual budget", money(figures.total)],
    ["Allocated", money(figures.allocated)],
    ["Funds received", money(figures.received)],
    ["Expenditures", money(figures.spent)],
    ["Remaining balance", money(figures.remaining)],
    [
      "Budget used",
      figures.total ? `${figures.utilization.toFixed(1)}%` : "—",
    ],
  ];

  return (
    <div className="finance">
      <label className="select-row">
        Fiscal year
        <select
          value={year}
          onChange={(event) => setChosen(Number(event.target.value))}
        >
          {years.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </label>

      <dl className="figures">
        {cards.map(([label, value]) => (
          <div className="figure" key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <div className="chart-grid">
        <SeriesChart
          title={`Monthly funds in and out, ${year}`}
          labels={MONTHS}
          series={[
            { name: "Received", values: figures.monthlyIncome },
            { name: "Spent", values: figures.monthlyExpense },
          ]}
          format={shortMoney}
        />
        <Donut
          title="Budget utilization"
          value={figures.spent}
          total={figures.total}
          format={money}
        />
        <BarList
          title="Allocation by category"
          items={figures.categories.map((item) => ({
            label: item.name,
            value: item.allocated,
            note: `${shortMoney(item.spent)} spent`,
          }))}
          format={money}
        />
        <BarList
          title="Sources of funds"
          items={figures.sources.map((item) => ({
            label: item.name,
            value: item.amount,
          }))}
          format={money}
        />
        <SeriesChart
          title="Yearly budget and spending"
          labels={trend.map((item) => String(item.year))}
          series={[
            { name: "Budget", values: trend.map((item) => sum([item.total])) },
            { name: "Spent", values: trend.map((item) => item.spent) },
          ]}
          format={shortMoney}
        />
      </div>
    </div>
  );
}
