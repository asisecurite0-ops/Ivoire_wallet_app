import React, { useEffect, useState } from "react";
import { formatEther } from "@ethersproject/units";

function Portfolio({ networks, address }) {
  const [portfolio, setPortfolio] = useState({});
  const [totalUSD, setTotalUSD] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Mapping réseau → token principal
  const tokenMap = {
    ethereum: "ethereum",
    polygon: "matic-network",
    arbitrum: "arbitrum",
  };

  useEffect(() => {
    async function fetchPortfolio() {
      try {
        setLoading(true);
        setError(null);

        // Récupérer les prix USD depuis CoinGecko
        const ids = Object.values(tokenMap).join(",");
        const priceRes = await fetch(
          `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd`
        );
        const prices = await priceRes.json();

        const results = {};
        let total = 0;

        for (const net of networks) {
          const balanceRes = await fetch(
            `http://localhost:3001/balance/${net}/${address}`
          );
          const data = await balanceRes.json();

          if (data.error) {
            results[net] = { balance: 0, usd: 0 };
          } else {
            const balanceEth = parseFloat(formatEther(data.balance));
            const usdValue = balanceEth * prices[tokenMap[net]].usd;
            results[net] = { balance: balanceEth, usd: usdValue };
            total += usdValue;
          }
        }

        setPortfolio(results);
        setTotalUSD(total);
      } catch (err) {
        setError("Impossible de récupérer le portefeuille");
      } finally {
        setLoading(false);
      }
    }
    fetchPortfolio();
  }, [networks, address]);

  if (loading) return <p className="text-gray-500">Chargement du portefeuille...</p>;
  if (error) return <p className="text-red-600 font-semibold">⚠️ {error}</p>;

  return (
    <div className="mt-6">
      <h2 className="text-xl font-bold mb-4">Valeur du portefeuille</h2>
      <div className="overflow-x-auto shadow-md rounded-lg">
        <table className="min-w-full bg-white border border-gray-200">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2 border">Réseau</th>
              <th className="px-4 py-2 border">Solde</th>
              <th className="px-4 py-2 border">Valeur USD</th>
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
                  {portfolio[net]?.balance?.toFixed(4)}{" "}
                  {net === "polygon" ? "MATIC" : net === "arbitrum" ? "ARB" : "ETH"}
                </td>
                <td className="px-4 py-2 border">
                  ${portfolio[net]?.usd?.toFixed(2)}
                </td>
              </tr>
            ))}
            <tr className="bg-gray-100 font-bold">
              <td className="px-4 py-2 border">Total</td>
              <td className="px-4 py-2 border">—</td>
              <td className="px-4 py-2 border">${totalUSD.toFixed(2)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Portfolio;
