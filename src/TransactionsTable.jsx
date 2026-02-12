import React, { useEffect, useState } from "react";
import { formatUnits } from "@ethersproject/units";

function TransactionsTable({ network, address }) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchTransactions() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(
          `http://localhost:3001/transactions/${network}/${address}`
        );
        const data = await response.json();

        if (data.error) {
          setError(data.error);
          setTransactions([]);
        } else {
          setTransactions(data.transactions || []);
        }
      } catch (err) {
        setError("Impossible de récupérer les transactions");
      } finally {
        setLoading(false);
      }
    }
    fetchTransactions();
  }, [network, address]);

  if (loading) return <p className="text-gray-500">Chargement des transactions...</p>;
  if (error) return <p className="text-red-600 font-semibold">⚠️ {error}</p>;

  return (
    <div className="mt-6">
      <h2 className="text-xl font-bold mb-4 capitalize">
        Transactions sur {network}
      </h2>
      <div className="overflow-x-auto shadow-md rounded-lg">
        <table className="min-w-full bg-white border border-gray-200">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2 border">Bloc</th>
              <th className="px-4 py-2 border">Hash</th>
              <th className="px-4 py-2 border">De</th>
              <th className="px-4 py-2 border">Vers</th>
              <th className="px-4 py-2 border">Valeur</th>
              <th className="px-4 py-2 border">Asset</th>
              <th className="px-4 py-2 border">Catégorie</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx, index) => {
              let valueDisplay = tx.value;
              try {
                if (tx.rawContract?.decimal) {
                  const decimals = parseInt(tx.rawContract.decimal, 16);
                  valueDisplay = formatUnits(tx.rawContract.value, decimals);
                }
              } catch {
                valueDisplay = tx.value;
              }

              return (
                <tr
                  key={index}
                  className="hover:bg-gray-50 transition-colors duration-200"
                >
                  <td className="px-4 py-2 border">{parseInt(tx.blockNum, 16)}</td>
                  <td className="px-4 py-2 border">{tx.hash.slice(0, 12)}...</td>
                  <td className="px-4 py-2 border">{tx.from.slice(0, 12)}...</td>
                  <td className="px-4 py-2 border">
                    {tx.to ? tx.to.slice(0, 12) + "..." : "N/A"}
                  </td>
                  <td className="px-4 py-2 border">{valueDisplay}</td>
                  <td className="px-4 py-2 border">{tx.asset}</td>
                  <td className="px-4 py-2 border">{tx.category}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default TransactionsTable;
