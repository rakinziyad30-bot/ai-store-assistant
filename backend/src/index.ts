import cors from 'cors';
import express from 'express';
import { env } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import apiRoutes from './routes/apiRoutes';
import { handleMcpRequest } from './mcp/mcpHandler';

const app = express();

app.use(
  cors({
    origin: env.CLIENT_URL.replace(/\/+$/, ''),
    credentials: true,
  }),
);
app.use(express.json({ limit: '1mb' }));

app.post('/api/mcp', handleMcpRequest);
app.get('/api/mcp', handleMcpRequest);
app.delete('/api/mcp', handleMcpRequest);

app.use('/api', apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(env.PORT, () => {
  console.log(`AI Store Assistant API listening on http://localhost:${env.PORT}`);
});
