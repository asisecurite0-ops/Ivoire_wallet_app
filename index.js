// backend/index.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";   // ✅ Import dotenv
import fetch from "node-fetch";
import { Alchemy, Network } from "alchemy-sdk";

// ✅ Charger les variables d'environnement
dotenv.config();

const app = express();
app.use(cors());

// ✅ Vérifie la clé Alchemy
if (!process.env.ALCHEMY_API_KEY) {
  console.error("⚠️ Clé Alchemy manquante. Ajoute ALCHEMY_API_KEY dans ton .env");
  process.exit(1);
}

// ✅ Fonction utilitaire pour choisir le réseau
function getNetwork(networkParam) {
  switch (networkParam) {
    case "ethereum": return Network.ETH_MAINNET;
    case "polygon": return Network.MATIC_MAINNET;
    default: return Network.ETH_MAINNET;
  }
}

// ✅ Route Balance
app.get("/balance/:network/:address", async (req, res) => {
  try {
    const { network, address } = req.params;
    const alchemy = new Alchemy({ apiKey: process.env.ALCHEMY_API_KEY, network: getNetwork(network) });

    const balance = await alchemy.core.getBalance(address);
    res.json({
      balance: parseFloat(balance._hex) / 1e18,
      unit: "ETH",
    });
  } catch (error) {
    console.error("Erreur balance:", error.message);
    res.status(500).json({ error: "Impossible de récupérer le solde" });
  }
});

// ✅ Route Transactions (avec enrichissement des dates)
app.get("/transactions/:network/:address", async (req, res) => {
  try {
    const { network, address } = req.params;
    const alchemy = new Alchemy({ apiKey: process.env.ALCHEMY_API_KEY, network: getNetwork(network) });

    const response = await alchemy.core.getAssetTransfers({
      fromBlock: "0x0",
      toAddress: address,
      category: ["external", "erc20", "erc721", "erc1155"],
      maxCount: 20,
    });

    // ✅ Enrichir chaque transaction avec blockTimestamp
    const enrichedTransfers = await Promise.all(
      response.transfers.map(async (tx) => {
        try {
          const block = await alchemy.core.getBlock(tx.blockNum);
          return { ...tx, blockTimestamp: block.timestamp };
        } catch {
          return { ...tx, blockTimestamp: null };
        }
      })
    );

    res.json({ transfers: enrichedTransfers });
  } catch (error) {
    console.error("Erreur transactions:", error.message);
    res.status(500).json({ error: "Impossible de récupérer les transactions" });
  }
});

// ✅ Route Prix
app.get("/prices", async (req, res) => {
  try {
    const response = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=ethereum,bitcoin&vs_currencies=usd"
    );
    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error("Erreur prix:", error.message);
    res.status(500).json({ error: "Impossible de récupérer les prix" });
  }
});

// ✅ Lancement serveur
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Backend Ivoire Wallet lancé sur http://localhost:${PORT}`);
});
