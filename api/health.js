export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');

    return res.status(405).json({
      status: 'error',
      message: 'Método no permitido'
    });
  }

  return res.status(200).json({
    status: 'ok',
    service: 'LeoContigo',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
}