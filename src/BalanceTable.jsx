import React, { useEffect, useState } from "react";
import { formatEther } from "@ethersproject/units";

function BalanceTable({ networks, address }) {
  const [balances, setBalances] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchBalances() {
      try {
        setLoading(true);
        setError(null);

        const results = {};
        for (const net of networks) {
          const response = await fetch(
            `http://localhost:3001/balance/${net}/${address}`
          );
          const data = await response.json();
          if (data.error) {
            results[net] = "Erreur";
          } else {
            results[net] = formatEther(data.balance);
          }
        }
        setBalances(results);
      } catch (err) {
        setError("Impossible de récupérer les soldes");
      } finally {
        setLoading(false);
      }
    }
    fetchBalances();
  }, [networks, address]);

  if (loading) return <p className="text-gray-500">Chargement des soldes...</p>;
  if (error) return <p className="text-red-600 font-semibold">⚠️ {error}</p>;

  return (
    <div className="mt-6">
      <h2 className="text-xl font-bold mb-4">Soldes de l’adresse</h2>
      <div className="overflow-x-auto shadow-md rounded-lg">
        <table className="min-w-full bg-white border border-gray-200">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2 border">Réseau</th>
              <th className="px-4 py-2 border">Adresse</th>
              <th className="px-4 py-2 border">Solde</th>
            </tr>
          </thead>
          <tbody>
            {networks.map((net) => (
              <tr
                key={net}
                className="hover:bg-gray-50 transition-colors duration-200"
              >
                <td className="px-4 py-2 border capitalize">{net}</td>
                <td className="px-4 py-2 border">
                  {address.slice(0, 12)}...
                </td>
                <td className="px-4 py-2 border">
                  {balances[net] ? `${balances[net]} ETH` : "N/A"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default BalanceTable;
