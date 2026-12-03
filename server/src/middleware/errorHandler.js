function errorHandler(err, req, res, next) {
  console.error('[SERVER ERROR]', err);
  
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'An unexpected error occurred. Digital Saathi is safe and operational.',
    isDemoMode: true
  });
}

module.exports = errorHandler;
