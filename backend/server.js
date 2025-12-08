const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const authRoutes = require('./routes/auth');
const webhookRoutes = require('./routes/webhook');
const readingsRoutes = require('./routes/readings');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'OPTML Terra MVP backend running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/terra', webhookRoutes);
app.use('/api/readings', readingsRoutes);

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
});
