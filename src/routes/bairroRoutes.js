const express = require('express');
const router = express.Router();
const {
  listarBairros,
  buscarBairroPorId,
  criarBairro,
  atualizarBairro,
  deletarBairro,
  obterEstatisticas
} = require('../controllers/bairroController');

// Importar validações
const { validate, validateId } = require('../validations/middleware');
const { bairroSchema } = require('../validations/schemas');

// GET /api/bairros - Listar todos os bairros
router.get('/', listarBairros);

// GET /api/bairros/:id - Buscar bairro por ID
router.get('/:id', validateId, buscarBairroPorId);

// POST /api/bairros - Criar novo bairro
router.post('/', validate(bairroSchema.criar), criarBairro);

// PUT /api/bairros/:id - Atualizar bairro
router.put('/:id', validateId, validate(bairroSchema.atualizar), atualizarBairro);

// GET /api/bairros/:id/estatisticas - Obter estatísticas do bairro
router.get('/:id/estatisticas', validateId, obterEstatisticas);

// DELETE /api/bairros/:id - Deletar bairro
router.delete('/:id', validateId, deletarBairro);

module.exports = router;