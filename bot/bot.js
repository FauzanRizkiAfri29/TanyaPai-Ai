const bot = require('../config/telegram');
const telegramService = require('../services/telegramService');
const registerStartHandler = require('./handlers/startHandler');
const registerStatistikHandler = require('./handlers/statistikHandler');
const registerRiwayatHandler = require('./handlers/riwayatHandler');

let sudahJalan = false;

// Menyalakan bot Telegram beserta handler command dan koneksi Long Polling
function startBot() {
  if (!bot) {
    console.warn('Bot Telegram tidak aktif (token belum diisi atau mode test)');
    return;
  }

  if (sudahJalan) {
    return;
  }
  sudahJalan = true;

  registerStartHandler(bot);
  registerStatistikHandler(bot);
  registerRiwayatHandler(bot);

  bot.on('polling_error', (err) => {
    const kode = err && err.code ? err.code : 'UNKNOWN';
    const pesan = telegramService.maskToken(err && err.message ? err.message : err);
    console.error(`Telegram polling error [${kode}]: ${pesan}`);
  });

  // Long Polling berarti aplikasi yang aktif menanyakan update ke Telegram (tanpa HTTPS publik), berbeda dengan webhook.
  bot
    .startPolling()
    .then(() => {
      console.log('🤖 Bot Telegram aktif (long polling)');
    })
    .catch((err) => {
      const pesan = telegramService.maskToken(err && err.message ? err.message : err);
      console.error('Gagal menyalakan polling bot Telegram:', pesan);
    });
}

module.exports = { startBot };
