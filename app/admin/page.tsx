"use client";

import { useEffect, useState } from "react";

interface Lead {
  url: string;
  email: string | null;
  timestamp: string;
}

export default function AdminLeads() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [password, setPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(false);

  const ADMIN_PASSWORD = "skoolmoney"; // Change this later

  const loadLeads = async () => {
    const res = await fetch("/api/leads");
    if (res.ok) {
      const data = await res.json();
      setLeads(data);
    }
  };

  const handleLogin = () => {
    if (password === ADMIN_PASSWORD) {
      setAuthenticated(true);
      loadLeads();
    } else {
      alert("Wrong password");
    }
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950">
        <div className="w-full max-w-sm p-8">
          <h1 className="text-2xl font-semibold mb-6">SkoolCard Admin</h1>
          <input
            type="password"
            placeholder="Enter admin password"
            className="w-full bg-zinc-900 border border-white/10 rounded-lg p-3 mb-4"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
          />
          <button
            onClick={handleLogin}
            className="w-full bg-white text-black py-3 rounded-lg font-medium"
          >
            Access Leads
          </button>
          <p className="text-xs text-white/50 mt-4 text-center">
            For retargeting purposes only
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-semibold">Leads ({leads.length})</h1>
        <button
          onClick={() => {
            const csv = [
              ["URL", "Email", "Timestamp"],
              ...leads.map((l) => [l.url, l.email || "", l.timestamp]),
            ]
              .map((row) => row.join(","))
              .join("\n");

            const blob = new Blob([csv], { type: "text/csv" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "skoolcard-leads.csv";
            a.click();
          }}
          className="px-4 py-2 bg-emerald-500 text-black rounded-lg text-sm font-medium"
        >
          Export CSV
        </button>
      </div>

      <div className="space-y-2">
        {leads.length === 0 && <p className="text-white/50">No leads yet.</p>}
        {leads
          .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
          .map((lead, i) => (
            <div
              key={i}
              className="bg-zinc-900 border border-white/10 rounded-xl p-4 flex justify-between items-center"
            >
              <div>
                <a
                  href={lead.url}
                  target="_blank"
                  className="font-mono text-emerald-400 hover:underline"
                >
                  {lead.url}
                </a>
                {lead.email && (
                  <div className="text-sm text-white/70 mt-1">{lead.email}</div>
                )}
              </div>
              <div className="text-xs text-white/50 font-mono">
                {new Date(lead.timestamp).toLocaleString()}
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
