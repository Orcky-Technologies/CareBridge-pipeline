'use strict';

/** One structured log line per request. Avoids logging query strings (may contain personal data). */
function requestLogger(req, res, next) {
  const started = process.hrtime.bigint();
  res.on('finish', () => {
    if (req.path === '/healthz' || process.env.QUIET_LOGS) return;
    const ms = Number(process.hrtime.bigint() - started) / 1e6;
    console.log(JSON.stringify({
      time: new Date().toISOString(),
      method: req.method,
      path: req.path,
      status: res.statusCode,
      ms: Math.round(ms * 10) / 10,
    }));
  });
  next();
}

module.exports = { requestLogger };
