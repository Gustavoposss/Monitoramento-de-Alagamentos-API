const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Middleware de logging para debug
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Importar rotas
const bairroRoutes = require('./routes/bairroRoutes');
const sensorRoutes = require('./routes/sensorRoutes');
const alertaRoutes = require('./routes/alertaRoutes');

// Rota de teste/health check
app.get('/', (req, res) => {
  res.json({
    message: 'API de Monitoramento de Alagamentos - Fortaleza',
    status: 'online',
    timestamp: new Date().toISOString()
  });
});

// Rota de health check mais detalhada
app.get('/health', (req, res) => {
  res.json({
    service: 'API de Alagamentos',
    status: 'healthy',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    endpoints: {
      base: '/',
      health: '/health',
      bairros: '/api/bairros',
      sensores: '/api/sensores',
      alertas: '/api/alertas'
    }
  });
});

// Usar as rotas
app.use('/api/bairros', bairroRoutes);
app.use('/api/sensores', sensorRoutes);
app.use('/api/alertas', alertaRoutes);

// Middleware de tratamento de erros
app.use((err, req, res, next) => {
  console.error('Erro na aplicação:', err);
  res.status(500).json({
    error: 'Erro interno do servidor',
    message: err.message
  });
});

// Middleware para rotas não encontradas
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Rota não encontrada',
    path: req.originalUrl
  });
});

// Inicializar o servidor apenas se não estiver em teste
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando na porta ${PORT}`);
    console.log(`📊 API de Monitoramento de Alagamentos - Fortaleza`);
    console.log(`🌐 Acesse: http://localhost:${PORT}`);
    console.log(` Health check: http://localhost:${PORT}/health`);
    console.log(`🏘️ Bairros: http://localhost:${PORT}/api/bairros`);
    console.log(`📡 Sensores: http://localhost:${PORT}/api/sensores`);
    console.log(`🚨 Alertas: http://localhost:${PORT}/api/alertas`);
  });
}

module.exports = app;