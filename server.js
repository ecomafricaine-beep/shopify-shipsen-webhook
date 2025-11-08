server.js
import express from "express";
import axios from "axios";

const app = express();
app.use(express.json());

const SHIPSEN_KEY = "y0as19clzrx5tkv5zopig27fgfzfqqmtld5p4zqr";
const SHIPSEN_SECRET = "i4qnq6g6fgmh11dz8khahatzpqp4ws4e5oykqlpr";

app.post("/webhook", async (req, res) => {
  try {
    const order = req.body;

    const data = {
      orderId: order.id.toString(),
      source: "SHOPIFY",
      fullName: `${order.shipping_address.first_name} ${order.shipping_address.last_name}`,
      phone: order.shipping_address.phone,
      country: order.shipping_address.country_code,
      city: order.shipping_address.city,
      address: order.shipping_address.address1,
      total: order.total_price,
      items: order.line_items.map(item => ({
        name: item.title,
        code: item.id.toString(),
        quantity: item.quantity,
        price: item.price
      }))
    };

    const response = await axios.post(
      `https://api.shipsen.com/orders/apicreate?key=${SHIPSEN_KEY}&secret=${SHIPSEN_SECRET}&source=SHOPIFY`,
      data,
      { headers: { "Content-Type": "application/json" } }
    );

    console.log("✅ Commande envoyée à ShipSen :", response.data);
    res.status(200).send("OK");
  } catch (error) {
    console.error("❌ Erreur d’envoi à ShipSen :", error.message);
    res.status(500).send("Erreur serveur");
  }
});

app.get("/", (req, res) => res.send("✅ Webhook actif sur Render !"));

app.listen(10000, () => console.log("Serveur actif sur le port 10000"));
