export class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const badRequest = (msg) => new AppError(400, msg);
export const forbidden = (msg = 'Kamu tidak punya akses untuk aksi ini') => new AppError(403, msg);
export const notFound = (msg = 'Data tidak ditemukan') => new AppError(404, msg);
export const conflict = (msg) => new AppError(409, msg);

export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
