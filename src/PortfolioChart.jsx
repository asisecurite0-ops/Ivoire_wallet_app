import React, { useEffect, useState } from "react";
import { Pie } from "react-chartjs-2";
import { formatEther } from "@ethersproject/units";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

function PortfolioChart({ networks, address }) {
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Mapping réseau → token principal
  const tokenMap = {
    ethereum: "ethereum",
    polygon: "matic-network",
    arbitrum: "arbitrum",
  };

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);

        // Récupérer les prix USD depuis CoinGecko
        const ids = Object.values(tokenMap).join(",");
        const priceRes = await fetch(
          `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd`
        );
        const prices = await priceRes.json();

        const labels = [];
        const values = [];
        const colors = ["#3b82f6", "#10b981", "#f59e0b"]; // bleu, vert, orange

        for (const net of networks) {
          const balanceRes = await fetch(
            `http://localhost:3001/balance/${net}/${address}`
          );
          const data = await balanceRes.json();

          if (!data.error) {
            const balanceEth = parseFloat(formatEther(data.balance));
            const usdValue = balanceEth * prices[tokenMap[net]].usd;
            labels.push(net.charAt(0).toUpperCase() + net.slice(1));
            values.push(usdValue);
          }
        }

        setChartData({
          labels,
          datasets: [
            {
              data: values,
              backgroundColor: colors,
              borderColor: "#fff",
              borderWidth: 2,
            },
          ],
        });
      } catch (err) {
        console.error("Erreur PortfolioChart:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [networks, address]);

  if (loading) return <p className="text-gray-500">Chargement du graphique...</p>;
  if (!chartData) return <p className="text-red-600">⚠️ Impossible de charger le graphique</p>;

  return (
    <div className="mt-6">
      <h2 className="text-xl font-bold mb-4">Répartition du portefeuille (USD)</h2>
      <div className="w-96 mx-auto">
        <Pie data={chartData} />
      </div>
    </div>
  );
}

export default PortfolioChart;
