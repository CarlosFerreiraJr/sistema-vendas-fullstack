export function errorHandler(err, req, res, next) {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({
    erro: status === 500 ? "Erro interno do servidor." : err.message
  });
}
