export function notFoundHandler(req, res) {
  res.status(404).json({ message: `Endpoint ${req.method} ${req.originalUrl} tidak ada` });
}

export function errorHandler(err, _req, res, _next) {
  if (err.status) return res.status(err.status).json({ message: err.message });

  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Format JSON tidak valid' });
  if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Data sudah ada' });
  if (err.code === 'ER_NO_REFERENCED_ROW_2') return res.status(404).json({ message: 'Data terkait tidak ditemukan' });

  console.error(err);
  res.status(500).json({ message: 'Terjadi kesalahan di server' });
}
