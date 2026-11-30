import express from 'express';
import cors from 'cors';

const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    status: 'UP',
    message: 'ETIMS 2027 Minimal Serverless Handler Active',
    timestamp: new Date().toISOString()
  });
});

app.get('/', (req, res) => {
  res.json({
    ok: true,
    message: 'ETIMS 2027 API Root'
  });
});

export default app;
