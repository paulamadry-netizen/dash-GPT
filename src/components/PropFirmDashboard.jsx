import React, { useState, useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  AreaChart,
  Area,
} from "recharts";

// Example single-file React component for a prop-firm dashboard inspired by FTMO
// Uses Tailwind CSS utility classes and shadcn-style imports for structure (assumed available).
// This file is intentionally standalone with mock data so you can preview immediately.

export default function PropFirmDashboard() {
  // Mock account & trading data
  const [accounts] = useState([
    { id: 1, name: "Main Challenge", balance: 100000, ddLimit: 8, status: "Active" },
    { id: 2, name: "Evaluation", balance: 50000, ddLimit: 8, status: "Paused" },
  ]);

  const [selectedAccount, setSelectedAccount] = useState(accounts[0]);

  const equityHistory = useMemo(
    () => [
      { date: "2025-11-01", equity: 100000 },
      { date: "2025-11-03", equity: 101500 },
      { date: "2025-11-05", equity: 100800 },
      { date: "2025-11-07", equity: 102900 },
      { date: "2025-11-09", equity: 101000 },
      { date: "2025-11-11", equity: 103200 },
      { date: "2025-11-13", equity: 104500 },
      { date: "2025-11-15", equity: 103700 },
      { date: "2025-11-17", equity: 105200 },
      { date: "2025-11-19", equity: 106000 },
    ],
    []
  );

  const [positions, setPositions] = useState([
    { id: "T1", symbol: "EUR/USD", size: 0.5, entry: 1.0876, pl: 1200, side: "Long" },
    { id: "T2", symbol: "AAPL", size: 50, entry: 170.2, pl: -420, side: "Short" },
  ]);

  const trades = useMemo(
    () => [
      { id: 101, date: "2025-11-19", symbol: "EUR/USD", size: 0.5, pnl: 1200, note: "scalp" },
      { id: 102, date: "2025-11-18", symbol: "AAPL", size: 50, pnl: -420, note: "overnight" },
      { id: 103, date: "2025-11-17", symbol: "GBP/USD", size: 1.2, pnl: 900, note: "swing" },
    ],
    []
  );

  const [filters, setFilters] = useState({ symbol: "", minPnl: null });

  // Derived metrics
  const metrics = useMemo(() => {
    const totalPnl = trades.reduce((s, t) => s + t.pnl, 0);
    const winRate = Math.round((trades.filter((t) => t.pnl > 0).length / trades.length) * 100);
    const maxDD = 6.4; // mocked
    return { totalPnl, winRate, maxDD };
  }, [trades]);

  // Actions
  function exportCsv() {
    const header = ["id", "date", "symbol", "size", "pnl", "note"].join(",");
    const rows = trades.map((t) => [t.id, t.date, t.symbol, t.size, t.pnl, `\"${t.note}\"`].join(","));
    const csv = [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "trades.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function closePosition(id) {
    setPositions((prev) => prev.filter((p) => p.id !== id));
  }

  // Filtered trades for table
  const visibleTrades = trades.filter((t) => {
    if (filters.symbol && !t.symbol.includes(filters.symbol)) return false;
    if (filters.minPnl !== null && t.pnl < filters.minPnl) return false;
    return true;
  });

  // New: add view state for navigation
  const [view, setView] = useState("dashboard");

  return (
    <div className="min-h-screen bg-slate-50 p-6 font-sans text-slate-800">
      <header className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <h1 className="text-2xl font-bold cursor-pointer" onClick={() => setView("dashboard")}>
            PropFirm Dashboard
          </h1>
          <nav className="flex items-center gap-4 text-sm">
            <button onClick={() => setView("dashboard")} className="hover:text-indigo-600">Dashboard</button>
            <button onClick={() => setView("accounts")} className="hover:text-indigo-600">Comptes</button>
            <button onClick={() => setView("profile")} className="hover:text-indigo-600">Profile</button>
            <button onClick={() => setView("payment")} className="hover:text-indigo-600">Paiement</button>
            <button onClick={() => setView("contact")} className="hover:text-indigo-600">Contact</button>
          </nav>
        </div>
        {view === "dashboard" && (
          <div className="flex items-center gap-3">
            <select
              className="rounded-md border px-3 py-2"
              value={selectedAccount.id}
              onChange={(e) => setSelectedAccount(accounts.find((a) => a.id === Number(e.target.value)))}
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
            <a href="https://amafirm.framer.website/?editSite" target="_blank" rel="noopener noreferrer" className="rounded-md bg-indigo-600 px-4 py-2 text-white">Nouveau défi</a>
          </div>
        )}
      </header>

      {view === "contact" ? (
        <main className="max-w-xl mx-auto bg-white p-6 rounded-xl shadow">
          <h2 className="text-xl font-semibold mb-4">Contacter le service client</h2>
          <form className="grid gap-4 text-sm">
            <input className="border p-2 rounded" placeholder="Nom complet" />
            <input className="border p-2 rounded" placeholder="Adresse email" />
            <textarea className="border p-2 rounded h-32" placeholder="Votre message"></textarea>
            <button className="mt-2 rounded-md bg-indigo-600 px-4 py-2 text-white">Envoyer</button>
          </form>
        </main>
      ) : view === "payment" ? (
        <main className="max-w-xl mx-auto bg-white p-6 rounded-xl shadow">
          <h2 className="text-xl font-semibold mb-4">Demande de payout</h2>
          <form className="grid gap-4 text-sm">
            <input className="border p-2 rounded" placeholder="Email" />
            <input type="password" className="border p-2 rounded" placeholder="Mot de passe" />
            <input type="number" className="border p-2 rounded" placeholder="Montant souhaité" />
            <button className="mt-2 rounded-md bg-indigo-600 px-4 py-2 text-white">Demander le payout</button>
          </form>
        </main>
      ) : view === "profile" ? (
        <main className="max-w-xl mx-auto bg-white p-6 rounded-xl shadow">
          <h2 className="text-xl font-semibold mb-4">Profil du client</h2>
          <form className="grid gap-4 text-sm">
            <input className="border p-2 rounded" placeholder="Nom" />
            <input className="border p-2 rounded" placeholder="Prénom" />
            <input className="border p-2 rounded" placeholder="Adresse" />
            <input className="border p-2 rounded" placeholder="Numéro de téléphone" />
            <input className="border p-2 rounded" placeholder="Pays" />
            <input type="date" className="border p-2 rounded" placeholder="Date de naissance" />
            <button className="mt-2 rounded-md bg-indigo-600 px-4 py-2 text-white">Enregistrer</button>
          </form>
        </main>
      ) : view === "accounts" ? (
        <main className="grid grid-cols-1 gap-6">
          <div className="rounded-xl bg-white p-4 shadow">
            <h2 className="text-xl font-semibold mb-4">Comptes actifs & Challenges</h2>
            <div className="grid gap-4">
              {accounts.map((acc) => (
                <div
                  key={acc.id}
                  className="flex items-center justify-between border rounded-lg p-4 hover:bg-slate-100 cursor-pointer"
                  onClick={() => {
                    setSelectedAccount(acc);
                    setView("dashboard");
                  }}
                >
                  <div>
                    <div className="font-semibold">{acc.name}</div>
                    <div className="text-xs text-slate-500">Status: {acc.status}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{acc.balance.toLocaleString()} €</div>
                    <div className="text-xs text-slate-400">DD limite: {acc.ddLimit}%</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      ) : (
        <main className="grid grid-cols-12 gap-6">
          {/* Left column: Metrics & chart */}
          <section className="col-span-8 space-y-6">
            <div className="grid grid-cols-3 gap-4">
              <div className="rounded-xl bg-white p-4 shadow">
                <div className="text-sm text-slate-500">Equity</div>
                <div className="mt-2 flex items-baseline gap-3">
                  <div className="text-2xl font-semibold">{selectedAccount.balance.toLocaleString()} €</div>
                  <div className="rounded-full bg-green-100 px-2 py-1 text-sm text-green-700">+4.2%</div>
                </div>
                <div className="text-xs text-slate-400 mt-2">DD max autorisé: {selectedAccount.ddLimit}%</div>
              </div>

              <div className="rounded-xl bg-white p-4 shadow">
                <div className="text-sm text-slate-500">Performance</div>
                <div className="mt-2 text-2xl font-semibold">{metrics.totalPnl} €</div>
                <div className="text-xs text-slate-400 mt-2">Win rate: {metrics.winRate}% • Max DD: {metrics.maxDD}%</div>
              </div>

              <div className="rounded-xl bg-white p-4 shadow">
                <div className="text-sm text-slate-500">Challenge Progress</div>
                <div className="mt-3 flex items-center gap-3">
                  <div className="h-3 flex-1 rounded-full bg-slate-100">
                    <div className="h-3 rounded-full bg-indigo-600" style={{ width: "58%" }} />
                  </div>
                  <div className="text-sm font-medium">58%</div>
                </div>
                <div className="text-xs text-slate-400 mt-2">Étapes: Phase 1 / Phase 2 / Live</div>
              </div>
            </div>

            <div className="rounded-xl bg-white p-4 shadow">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Équity / Balance</h2>
                <div className="flex items-center gap-3 text-sm text-slate-500">
                  <div className="flex items-center gap-1">Période</div>
                  <select className="rounded-md border px-2 py-1 text-sm">
                    <option>30j</option>
                    <option>90j</option>
                    <option>1an</option>
                  </select>
                </div>
              </div>

              <div className="mt-4 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={equityHistory}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="equity" stroke="#4f46e5" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-xl bg-white p-4 shadow">
              <h2 className="text-lg font-semibold">Positions ouvertes</h2>
              <div className="mt-3 grid gap-3">
                {positions.map((p) => (
                  <div key={p.id} className="flex items-center justify-between rounded-md border p-3">
                    <div>
                      <div className="font-medium">{p.symbol} <span className="text-xs text-slate-500">{p.side}</span></div>
                      <div className="text-xs text-slate-400">Size: {p.size} • Entry: {p.entry}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className={`text-sm font-semibold ${p.pl >= 0 ? 'text-green-600' : 'text-red-600'}`}>{p.pl} €</div>
                      <button onClick={() => closePosition(p.id)} className="rounded-md border px-3 py-1 text-sm">Close</button>
                    </div>
                  </div>
                ))}
                {positions.length === 0 && <div className="text-slate-500">Aucune position ouverte</div>}
              </div>
            </div>
          </section>

          {/* Right column: Trade history, rules, alerts */}
          <aside className="col-span-4 space-y-6">
            <div className="rounded-xl bg-white p-4 shadow">
              <h3 className="text-sm text-slate-500">Règles du challenge</h3>
              <ul className="mt-3 text-sm space-y-2 text-slate-600">
                <li>• Drawdown maximum: {selectedAccount.ddLimit}%</li>
                <li>• Objectif de profit: 10%</li>
                <li>• Minimum de 3 jours de trading</li>
                <li>• Perte journalière maximum: 3%</li>
              </ul>
              <div className="mt-3 flex justify-end">
                <button className="rounded-md bg-slate-100 px-3 py-1 text-sm">Voir détails</button>
              </div>
            </div>

            <div className="rounded-xl bg-white p-4 shadow">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Historique des trades</h3>
                <div className="flex items-center gap-2">
                  <input
                    placeholder="Symbole"
                    className="rounded-md border px-2 py-1 text-sm"
                    value={filters.symbol}
                    onChange={(e) => setFilters((f) => ({ ...f, symbol: e.target.value }))}
                  />
                  <button onClick={exportCsv} className="rounded-md bg-indigo-600 px-3 py-1 text-sm text-white">Export CSV</button>
                </div>
              </div>

              <div className="mt-3 max-h-64 overflow-auto">
                <table className="w-full table-auto text-sm">
                  <thead className="text-slate-500">
                    <tr>
                      <th className="text-left py-2">Date</th>
                      <th className="text-left py-2">Symbole</th>
                      <th className="text-right py-2">P&L</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleTrades.map((t) => (
                      <tr key={t.id} className="border-t">
                        <td className="py-2 text-slate-600">{t.date}</td>
                        <td className="py-2 text-slate-600">{t.symbol}</td>
                        <td className={`py-2 text-right font-medium ${t.pnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>{t.pnl} €</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {visibleTrades.length === 0 && <div className="text-center text-slate-400 py-4">Aucun trade correspondant</div>}
              </div>
            </div>

            <div className="rounded-xl bg-white p-4 shadow">
              <h3 className="text-lg font-semibold">Alertes & Notifications</h3>
              <div className="mt-3 space-y-2 text-sm text-slate-600">
                <div className="rounded-md bg-yellow-50 p-2">Alerte: Drawdown à 7.2% — proche du seuil.</div>
                <div className="rounded-md bg-green-50 p-2">Info: Vérification KYC complétée.</div>
              </div>
            </div>

            <div className="rounded-xl bg-white p-4 shadow">
              <h3 className="text-lg font-semibold">Paramètres</h3>
              <div className="mt-3 text-sm text-slate-600 space-y-2">
                <div>• Notification email: activé</div>
                <div>• Authentification 2FA: activée</div>
                <div>• API: <span className="text-slate-500">clef non connectée</span></div>
              </div>
              <div className="mt-3 flex justify-end">
                <button className="rounded-md bg-slate-100 px-3 py-1 text-sm">Modifier</button>
              </div>
            </div>
          </aside>
        </main>
      )}

      <footer className="mt-8 text-center text-xs text-slate-400">Prototype — connecte ton backend pour données réelles et gestion d'ordres</footer>
    </div>
  );
}
