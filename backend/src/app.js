const express = require("express");
const cors = require("cors");

const clientesRoutes = require("../routes/clientes.routes");
const prestamosRoutes = require("../routes/prestamos.routes");
const pagosRoutes = require("../routes/pagos.routes");
const ventasRoutes = require("../routes/ventas.routes");
const dashboardRoutes = require("../routes/dashboardRoutes");






const app = express();

app.use(cors());
app.use(express.json());

// Rutas
app.use("/api/clientes", clientesRoutes);
app.use("/api/prestamos", prestamosRoutes);
app.use("/api/pagos", pagosRoutes);
app.use("/api/ventas", ventasRoutes);
app.use("/api/dashboard", dashboardRoutes);

module.exports = app;
