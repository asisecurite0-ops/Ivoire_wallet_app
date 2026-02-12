import { useEffect, useState } from "react";
import "./App.css";

import { Line, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(LineElement, BarElement, CategoryScale, LinearScale, PointElement, Tooltip, Legend);

function App() {
  const [balance, setBalance] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [prices, setPrices] = useState(null);
  const [account, setAccount] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const [filterMin, setFilterMin] = useState("");
  const [filterMax, setFilterMax] = useState("");
  const [filterStartDate, setFilterStartDate] = useState("");
  const [filterEndDate, setFilterEndDate] = useState("");

  const API_URL = import.meta.env.VITE_API_URL;

  // ✅ Connexion MetaMask
  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
        setAccount(accounts[0]); // on récupère l’adresse directement
      } catch (error) {
        console.error("Erreur connexion MetaMask:", error);
      }
    } else {
      alert("MetaMask n'est pas installé !");
    }
  };

  useEffect(() => {
    if (!account) return;

    fetch(`${API_URL}/balance/ethereum/${account}`)
      .then(res => res.json())
      .then(data => setBalance(data));

    fetch(`${API_URL}/transactions/ethereum/${account}`)
      .then(res => res.json())
      .then(data => setTransactions(data.transfers || []));

    fetch(`${API_URL}/prices`)
      .then(res => res.json())
      .then(data => setPrices(data));
  }, [account]);

  const formatDate = (timestamp) => new Date(timestamp * 1000).toLocaleString();
  const formatValue = (value) => parseFloat(value).toFixed(6);

  const filteredTransactions = transactions.filter(tx => {
    const val = parseFloat(tx.value);
    const date = new Date(tx.blockTimestamp * 1000);

    if (filterMin && val < parseFloat(filterMin)) return false;
    if (filterMax && val > parseFloat(filterMax)) return false;
    if (filterStartDate && date < new Date(filterStartDate)) return false;
    if (filterEndDate && date > new Date(filterEndDate)) return false;

    return true;
  });

  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentTransactions = filteredTransactions.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);

  const cumulativeBalances = filteredTransactions.reduce((acc, tx, idx) => {
    const prevBalance = idx > 0 ? acc[idx - 1] : 0;
    acc.push(prevBalance + parseFloat(tx.value));
    return acc;
  }, []);

  return (
    <div className="app">
      <h1>Portefeuille Ivoire</h1>
      <p>Le portefeuille crypto premium, sécurisé et international.</p>

      <h2>Connecter mon wallet MetaMask</h2>
      {account ? (
        <p className="address">Adresse actuelle : {account}</p>
      ) : (
        <button onClick={connectWallet}>Connecter MetaMask</button>
      )}

      {/* reste du dashboard : solde, filtres, transactions, pagination, export CSV, graphique */}
    </div>
  );
}

export default App;
