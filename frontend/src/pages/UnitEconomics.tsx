import { useState } from "react";

function formatRwf(amount: number) {
  return `RWF ${amount.toLocaleString()}`;
}

export default function UnitEconomics() {
  const [boardQuantity, setBoardQuantity] = useState(10);
  const [boardCost, setBoardCost] = useState(20000);
  const [participants, setParticipants] = useState(40);
  const [trainingCostPerParticipant, setTrainingCostPerParticipant] = useState(5000);
  const [smallTrainingDays, setSmallTrainingDays] = useState(1);
  const [smallTrainingCostPerDay, setSmallTrainingCostPerDay] = useState(300000);

  const boardPrice = 50000;
  const largeTrainingPrice = 15000;
  const smallTrainingPrice = 750000;

  const boardRevenue = boardQuantity * boardPrice;
  const boardTotalCost = boardQuantity * boardCost;
  const boardProfit = boardRevenue - boardTotalCost;
  const boardProfitPerUnit = boardPrice - boardCost;

  const largeRevenue = participants * largeTrainingPrice;
  const largeTotalCost = participants * trainingCostPerParticipant;
  const largeProfit = largeRevenue - largeTotalCost;
  const largeProfitPerUnit = largeTrainingPrice - trainingCostPerParticipant;

  const smallRevenue = smallTrainingDays * smallTrainingPrice;
  const smallTotalCost = smallTrainingDays * smallTrainingCostPerDay;
  const smallProfit = smallRevenue - smallTotalCost;
  const smallProfitPerUnit = smallTrainingPrice - smallTrainingCostPerDay;

  const totalRevenue = boardRevenue + largeRevenue + smallRevenue;
  const totalCost = boardTotalCost + largeTotalCost + smallTotalCost;
  const totalProfit = totalRevenue - totalCost;
  const margin = totalRevenue > 0 ? Math.round((totalProfit / totalRevenue) * 100) : 0;

  const rows = [
    { name: "Board Game", price: boardPrice, cost: boardCost, profitPerUnit: boardProfitPerUnit, quantity: boardQuantity, revenue: boardRevenue, totalCost: boardTotalCost, profit: boardProfit },
    { name: "Training Large", price: largeTrainingPrice, cost: trainingCostPerParticipant, profitPerUnit: largeProfitPerUnit, quantity: participants, revenue: largeRevenue, totalCost: largeTotalCost, profit: largeProfit },
    { name: "Training Small", price: smallTrainingPrice, cost: smallTrainingCostPerDay, profitPerUnit: smallProfitPerUnit, quantity: smallTrainingDays, revenue: smallRevenue, totalCost: smallTotalCost, profit: smallProfit },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">Unit Economics</h1>
        <p className="mt-1 text-sm text-muted">Profit per board, per participant and per training day in RWF</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl bg-white p-5 transition hover:bg-brand-light">
          <p className="text-sm text-muted">Total Revenue</p>
          <p className="mt-2 text-xl font-bold text-teal">{formatRwf(totalRevenue)}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 transition hover:bg-brand-light">
          <p className="text-sm text-muted">Total Cost</p>
          <p className="mt-2 text-xl font-bold text-pink">{formatRwf(totalCost)}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 transition hover:bg-brand-light">
          <p className="text-sm text-muted">Total Profit</p>
          <p className="mt-2 text-xl font-bold text-ink">{formatRwf(totalProfit)}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 transition hover:bg-brand-light">
          <p className="text-sm text-muted">Profit Margin</p>
          <p className="mt-2 text-xl font-bold text-brand">{margin}%</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl bg-white p-5">
          <h2 className="font-bold text-ink">Board Game</h2>
          <p className="mt-1 text-sm text-muted">Price RWF 50,000 per board</p>
          <div className="mt-4 space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-ink">Number of Boards</label>
              <input type="number" min="0" value={boardQuantity} onChange={(e) => setBoardQuantity(Number(e.target.value))} className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-ink">Cost per Board (RWF)</label>
              <input type="number" min="0" value={boardCost} onChange={(e) => setBoardCost(Number(e.target.value))} className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand" />
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-5">
          <h2 className="font-bold text-ink">Training Large</h2>
          <p className="mt-1 text-sm text-muted">Price RWF 15,000 per participant per day</p>
          <div className="mt-4 space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-ink">Participants</label>
              <input type="number" min="0" value={participants} onChange={(e) => setParticipants(Number(e.target.value))} className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-ink">Cost per Participant (RWF)</label>
              <input type="number" min="0" value={trainingCostPerParticipant} onChange={(e) => setTrainingCostPerParticipant(Number(e.target.value))} className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand" />
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-5">
          <h2 className="font-bold text-ink">Training Small</h2>
          <p className="mt-1 text-sm text-muted">Price RWF 750,000 per day</p>
          <div className="mt-4 space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-ink">Days</label>
              <input type="number" min="0" value={smallTrainingDays} onChange={(e) => setSmallTrainingDays(Number(e.target.value))} className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-ink">Cost per Day (RWF)</label>
              <input type="number" min="0" value={smallTrainingCostPerDay} onChange={(e) => setSmallTrainingCostPerDay(Number(e.target.value))} className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand" />
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-5">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-muted">
                <th className="py-3 pr-4 font-medium">Unit</th>
                <th className="py-3 pr-4 font-medium">Price</th>
                <th className="py-3 pr-4 font-medium">Cost</th>
                <th className="py-3 pr-4 font-medium">Profit per Unit</th>
                <th className="py-3 pr-4 font-medium">Quantity</th>
                <th className="py-3 pr-4 font-medium">Revenue</th>
                <th className="py-3 pr-4 font-medium">Total Cost</th>
                <th className="py-3 font-medium">Profit</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.name} className="border-b border-border transition last:border-0 hover:bg-paper">
                  <td className="py-4 pr-4 font-semibold text-ink">{row.name}</td>
                  <td className="py-4 pr-4 text-ink/80">{formatRwf(row.price)}</td>
                  <td className="py-4 pr-4 text-ink/80">{formatRwf(row.cost)}</td>
                  <td className={`py-4 pr-4 font-semibold ${row.profitPerUnit >= 0 ? "text-teal" : "text-pink"}`}>{formatRwf(row.profitPerUnit)}</td>
                  <td className="py-4 pr-4 text-muted">{row.quantity}</td>
                  <td className="py-4 pr-4 font-semibold text-ink">{formatRwf(row.revenue)}</td>
                  <td className="py-4 pr-4 text-ink/80">{formatRwf(row.totalCost)}</td>
                  <td className={`py-4 font-semibold ${row.profit >= 0 ? "text-teal" : "text-pink"}`}>{formatRwf(row.profit)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm text-muted">
          Costs are examples. Change cost per board, cost per participant and cost per day to see real profit.
        </p>
      </div>
    </div>
  );
}