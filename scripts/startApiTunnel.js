const fs = require('fs');
const path = require('path');
const { Tunnel } = require('cloudflared');

delete process.env.HTTP_PROXY;
delete process.env.HTTPS_PROXY;
delete process.env.ALL_PROXY;
delete process.env.NO_PROXY;

const envPath = path.join(process.cwd(), '.env.local');
const BACKEND_PORT = process.env.BACKEND_PORT || 5002;

async function main() {
  const localUrl = `http://localhost:${BACKEND_PORT}`;
  const tunnel = Tunnel.quick(localUrl);

  const url = await new Promise((resolve, reject) => {
    const onUrl = (value) => resolve(value);
    const onError = (error) => reject(error);

    tunnel.once('url', onUrl);
    tunnel.once('error', onError);
  });

  await new Promise((resolve, reject) => {
    const onConnected = () => resolve();
    const onError = (error) => reject(error);

    tunnel.once('connected', onConnected);
    tunnel.once('error', onError);
  });

  const apiBaseUrl = `${url}/api`;
  fs.writeFileSync(envPath, `EXPO_PUBLIC_API_BASE_URL=${apiBaseUrl}\n`, 'utf8');

  console.log(`Tunnel URL: ${url}`);
  console.log(`Updated .env.local -> ${apiBaseUrl}`);
  console.log('Keep this terminal open while testing Expo Go.');

  const keepAlive = setInterval(() => {}, 60_000);

  const shutdown = async () => {
    try {
      clearInterval(keepAlive);
      tunnel.stop();
    } finally {
      process.exit(0);
    }
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((error) => {
  console.error('Failed to start API tunnel:', error);
  process.exit(1);
});
