const express = require('express');
const router = express.Router();
const {
  listarSensores,
  buscarSensorPorId,
  listarSensoresPorBairro,
  criarSensor,
  atualizarSensor,
  deletarSensor
} = require('../controllers/sensorController');

// Importar validações
const { validate, validateId } = require('../validations/middleware');
const { sensorSchema } = require('../validations/schemas');

// GET /api/sensores - Listar todos os sensores
router.get('/', listarSensores);

// GET /api/sensores/bairro/:bairroId - Listar sensores por bairro
router.get('/bairro/:bairroId', listarSensoresPorBairro);

// GET /api/sensores/:id - Buscar sensor por ID
router.get('/:id', validateId, buscarSensorPorId);

// POST /api/sensores - Criar novo sensor
router.post('/', criarSensor);

// PUT /api/sensores/:id - Atualizar sensor
router.put('/:id', validateId, validate(sensorSchema.atualizar), atualizarSensor);

// DELETE /api/sensores/:id - Deletar sensor
router.delete('/:id', validateId, deletarSensor);

module.exports = router;