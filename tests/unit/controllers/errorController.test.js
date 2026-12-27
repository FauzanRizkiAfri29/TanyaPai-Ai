import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
const { ai } = require('../../../config/gemini');
const Riwayat = require('../../../models/riwayatModel');
const { chat } = require('../../../controllers/chatController');
const { materi } = require('../../../controllers/materiController');
const { soal } = require('../../../controllers/soalController');
const riwayat = require('../../../controllers/riwayatController');

const buatRes = () => ({ status: vi.fn().mockReturnThis(), json: vi.fn() });
const body = { message: 'halo', topik: 'Wudu', jumlah: 1 };
const gagalAI = (status) =>
  vi.spyOn(ai.models, 'generateContent').mockRejectedValue(Object.assign(new Error('gagal'), { status }));

beforeEach(() => vi.spyOn(console, 'error').mockImplementation(() => {}));
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('controller AI saat layanan bermasalah', () => {
  it.each([
    ['chat', chat],
    ['materi', materi],
    ['soal', soal],
  ])('%s mengembalikan 503 jika AI sibuk', async (_nama, controller) => {
    vi.useFakeTimers(); // lewati jeda retry
    gagalAI(429);
    const res = buatRes();

    const proses = controller({ body }, res);
    await vi.runAllTimersAsync();
    await proses;

    expect(res.status).toHaveBeenCalledWith(503);
  });

  it.each([
    ['materi', materi],
    ['soal', soal],
  ])('%s mengembalikan 500 untuk error lain', async (_nama, controller) => {
    gagalAI(400);
    const res = buatRes();

    await controller({ body }, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });
});

describe('riwayat.controller saat database bermasalah', () => {
  const dbMati = Object.assign(new Error('mati'), { name: 'SequelizeConnectionRefusedError' });
  const req = { params: { id: '1' }, query: {}, body: { untukKuis: true } };

  it.each([
    ['create', 'create'],
    ['list', 'findAll'],
    ['detail', 'findByPk'],
    ['remove', 'destroy'],
    ['setKuis', 'findByPk'],
  ])('%s mengembalikan 503 jika database mati', async (aksi, method) => {
    vi.spyOn(Riwayat, method).mockRejectedValue(dbMati);
    const res = buatRes();

    await riwayat[aksi](req, res);

    expect(res.status).toHaveBeenCalledWith(503);
  });
});