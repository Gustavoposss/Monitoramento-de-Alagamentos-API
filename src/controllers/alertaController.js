const alertaService = require('../services/alertaService');

// GET /api/alertas - Listar todos os alertas
const listarAlertas = async (req, res) => {
  try {
    const resultado = await alertaService.listarTodos();
    res.json(resultado);
  } catch (error) {
    console.error('Erro ao listar alertas:', error);
    res.status(500).json({
      success: false,
      error: 'Erro interno do servidor',
      message: error.message
    });
  }
};

// GET /api/alertas/:id - Buscar alerta por ID
const buscarAlertaPorId = async (req, res) => {
  try {
    const { id } = req.params;
    const resultado = await alertaService.buscarPorId(id);
    res.json(resultado);
  } catch (error) {
    console.error('Erro ao buscar alerta:', error);
    if (error.message.includes('não encontrado')) {
      return res.status(404).json({
        success: false,
        error: 'Alerta não encontrado'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Erro interno do servidor',
      message: error.message
    });
  }
};

// GET /api/alertas/bairro/:bairroId - Listar alertas por bairro
const listarAlertasPorBairro = async (req, res) => {
  try {
    const { bairroId } = req.params;
    const resultado = await alertaService.listarPorBairro(bairroId);
    res.json(resultado);
  } catch (error) {
    console.error('Erro ao listar alertas por bairro:', error);
    if (error.message.includes('não encontrado')) {
      return res.status(404).json({
        success: false,
        error: 'Bairro não encontrado'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Erro interno do servidor',
      message: error.message
    });
  }
};

// GET /api/alertas/tipo/:tipo - Listar alertas por tipo
const listarAlertasPorTipo = async (req, res) => {
  try {
    const { tipo } = req.params;
    const resultado = await alertaService.listarPorTipo(tipo);
    res.json(resultado);
  } catch (error) {
    console.error('Erro ao listar alertas por tipo:', error);
    res.status(500).json({
      success: false,
      error: 'Erro interno do servidor',
      message: error.message
    });
  }
};

// GET /api/alertas/recentes/:horas? - Listar alertas recentes
const listarAlertasRecentes = async (req, res) => {
  try {
    const { horas = 24 } = req.params;
    const resultado = await alertaService.listarRecentes(parseInt(horas));
    res.json(resultado);
  } catch (error) {
    console.error('Erro ao listar alertas recentes:', error);
    res.status(500).json({
      success: false,
      error: 'Erro interno do servidor',
      message: error.message
    });
  }
};

// POST /api/alertas - Criar novo alerta
const criarAlerta = async (req, res) => {
  try {
    const resultado = await alertaService.criar(req.body);
    res.status(201).json(resultado);
  } catch (error) {
    console.error('Erro ao criar alerta:', error);
    if (error.message.includes('não encontrado')) {
      return res.status(404).json({
        success: false,
        error: 'Bairro não encontrado'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Erro interno do servidor',
      message: error.message
    });
  }
};

// DELETE /api/alertas/:id - Deletar alerta
const deletarAlerta = async (req, res) => {
  try {
    const { id } = req.params;
    const resultado = await alertaService.deletar(id);
    res.json(resultado);
  } catch (error) {
    console.error('Erro ao deletar alerta:', error);
    if (error.message.includes('não encontrado')) {
      return res.status(404).json({
        success: false,
        error: 'Alerta não encontrado'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Erro interno do servidor',
      message: error.message
    });
  }
};

// GET /api/alertas/estatisticas - Obter estatísticas dos alertas
const obterEstatisticas = async (req, res) => {
  try {
    const resultado = await alertaService.obterEstatisticas();
    res.json(resultado);
  } catch (error) {
    console.error('Erro ao obter estatísticas:', error);
    res.status(500).json({
      success: false,
      error: 'Erro interno do servidor',
      message: error.message
    });
  }
};

// DELETE /api/alertas/limpar/:dias? - Limpar alertas antigos
const limparAlertasAntigos = async (req, res) => {
  try {
    const { dias = 30 } = req.params;
    const resultado = await alertaService.limparAlertasAntigos(parseInt(dias));
    res.json(resultado);
  } catch (error) {
    console.error('Erro ao limpar alertas antigos:', error);
    res.status(500).json({
      success: false,
      error: 'Erro interno do servidor',
      message: error.message
    });
  }
};

module.exports = {
  listarAlertas,
  buscarAlertaPorId,
  listarAlertasPorBairro,
  listarAlertasPorTipo,
  listarAlertasRecentes,
  criarAlerta,
  deletarAlerta,
  obterEstatisticas,
  limparAlertasAntigos
};
