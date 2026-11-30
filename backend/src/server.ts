import 'dotenv/config';import app from './app';
const port=Number(process.env.API_PORT||4001);const server=app.listen(port,()=>console.log(`MarketSphere API listening on http://localhost:${port}`));
const shutdown=()=>server.close(()=>process.exit(0));process.on('SIGTERM',shutdown);process.on('SIGINT',shutdown);
