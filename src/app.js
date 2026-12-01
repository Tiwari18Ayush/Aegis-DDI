import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { requestContext } from './middlewares/requestContext.js';
import apiRouter from './routes/index.js';
import { notFound } from './middlewares/notFound.js';
import { errorHandler } from './middlewares/errorHandler.js';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '100kb' }));

app.use(requestContext);

app.use('/api/v1', apiRouter);

app.use(notFound);
app.use(errorHandler);

export default app;