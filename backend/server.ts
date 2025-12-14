import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

import authRoutes from './routes/auth';
import webhookRoutes from './routes/webhook';
import readingsRoutes from './routes/readings';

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
