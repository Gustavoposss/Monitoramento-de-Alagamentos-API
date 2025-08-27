const express = require('express');
const router = express.Router();
const {
  listarAlertas,
  buscarAlertaPorId,
  listarAlertasPorBairro,
  listarAlertasPorTipo,
  listarAlertasRecentes,
  criarAlerta,
  deletarAlerta,
  obterEstatisticas,
  limparAlertasAntigos
} = require('../controllers/alertaController');

// Importar validações
const { validate, validateId } = require('../validations/middleware');

// Schema para validação de Alerta
const alertaSchema = {
  criar: require('joi').object({
    tipo: require('joi').string()
      .valid('CHUVA_FORTE', 'ALERTA_ALAGAMENTO', 'TEMPERATURA_ALTA', 'MANUTENCAO')
      .required()
      .messages({
        'any.only': 'Tipo deve ser: CHUVA_FORTE, ALERTA_ALAGAMENTO, TEMPERATURA_ALTA ou MANUTENCAO',
        'any.required': 'Tipo é obrigatório'
      }),
    mensagem: require('joi').string()
      .min(10)
      .max(500)
      .required()
      .messages({
        'string.min': 'Mensagem deve ter pelo menos 10 caracteres',
        'string.max': 'Mensagem deve ter no máximo 500 caracteres',
        'any.required': 'Mensagem é obrigatória'
      }),
    bairroId: require('joi').string()
      .uuid()
      .required()
      .messages({
        'string.guid': 'ID do bairro deve ser um UUID válido',
        'any.required': 'ID do bairro é obrigatório'
      })
  })
};

// GET /api/alertas - Listar todos os alertas
router.get('/', listarAlertas);

// GET /api/alertas/estatisticas - Obter estatísticas
router.get('/estatisticas', obterEstatisticas);

// GET /api/alertas/recentes/:horas? - Listar alertas recentes
router.get('/recentes/:horas?', listarAlertasRecentes);

// GET /api/alertas/bairro/:bairroId - Listar alertas por bairro
router.get('/bairro/:bairroId', listarAlertasPorBairro);

// GET /api/alertas/tipo/:tipo - Listar alertas por tipo
router.get('/tipo/:tipo', listarAlertasPorTipo);

// GET /api/alertas/:id - Buscar alerta por ID
router.get('/:id', validateId, buscarAlertaPorId);

// POST /api/alertas - Criar novo alerta
router.post('/', validate(alertaSchema.criar), criarAlerta);

// DELETE /api/alertas/:id - Deletar alerta
router.delete('/:id', validateId, deletarAlerta);

// DELETE /api/alertas/limpar/:dias? - Limpar alertas antigos
router.delete('/limpar/:dias?', limparAlertasAntigos);

module.exports = router;
