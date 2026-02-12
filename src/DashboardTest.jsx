// src/DashboardTest.jsx
import React, { useState } from "react";

function DashboardTest() {
  const [address, setAddress] = useState("");
  const [network, setNetwork] = useState("ethereum");
  const [balance, setBalance] = useState(null);
  const [transactions, setTransactions] = useState([]);

  const fetchBalance = async () => {
    try {
      const res = await fetch(`http://localhost:3001/balance/${network}/${address}`);
      const data = await res.json();
      setBalance(data.balance);
    } catch (err) {
      console.error("Erreur balance:", err);
    }
  };

  const fetchTransactions = async () => {
    try {
      const res = await fetch(`http://localhost:3001/transactions/${network}/${address}`);
      const data = await res.json();
      setTransactions(data);
    } catch (err) {
      console.error("Erreur transactions:", err);
    }
  };

  return (
    <div style={{ padding: "20px", fontFamily: "Arial" }}>
      <h2>Ivoire Wallet Test Dashboard</h2>

      <div>
        <label>Adresse :</label>
        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="0x123..."
          style={{ marginLeft: "10px", width: "400px" }}
        />
      </div>

      <div style={{ marginTop: "10px" }}>
        <label>Réseau :</label>
        <select value={network} onChange={(e) => setNetwork(e.target.value)}>
          <option value="ethereum">Ethereum</option>
          <option value="polygon">Polygon</option>
          <option value="arbitrum">Arbitrum</option>
        </select>
      </div>

      <div style={{ marginTop: "20px" }}>
        <button onClick={fetchBalance}>Voir le solde</button>
        <button onClick={fetchTransactions} style={{ marginLeft: "10px" }}>
          Voir les transactions
        </button>
      </div>

      {balance && (
        <div style={{ marginTop: "20px" }}>
          <h3>Solde :</h3>
          <p>{balance}</p>
        </div>
      )}

      {transactions.length > 0 && (
        <div style={{ marginTop: "20px" }}>
          <h3>Transactions :</h3>
          <ul>
            {transactions.map((tx, idx) => (
              <li key={idx}>
                Hash: {tx.hash} | From: {tx.from} | To: {tx.to} | Value: {tx.value || tx.asset}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default DashboardTest;
