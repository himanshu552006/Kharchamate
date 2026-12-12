export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const notFound = (req, _res, next) => next(new HttpError(404, `No route for ${req.method} ${req.originalUrl}`));

// Express 5 forwards rejected promises here, so controllers need no try/catch.
export function errorHandler(err, _req, res, _next) {
  if (err.name === 'ZodError') {
    const first = err.issues[0];
    return res.status(400).json({ message: `${first.path.join('.') || 'input'}: ${first.message}` });
  }
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid id' });
  if (err.name === 'VersionError') return res.status(409).json({ message: 'That changed just now. Please retry.' });
  if (err.code === 11000) return res.status(409).json({ message: 'That already exists' });
  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ message: status >= 500 ? 'Something went wrong on the server' : err.message });
}
