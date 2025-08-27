const bairroService = require('../services/bairroService');

// GET /api/bairros - Listar todos os bairros
const listarBairros = async (req, res) => {
  try {
    const resultado = await bairroService.listarTodos();
    res.json(resultado);
  } catch (error) {
    console.error('Erro ao listar bairros:', error);
    res.status(500).json({
      success: false,
      error: 'Erro interno do servidor',
      message: error.message
    });
  }
};

// GET /api/bairros/:id - Buscar bairro por ID
const buscarBairroPorId = async (req, res) => {
  try {
    const { id } = req.params;
    const resultado = await bairroService.buscarPorId(id);
    res.json(resultado);
  } catch (error) {
    console.error('Erro ao buscar bairro:', error);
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

// POST /api/bairros - Criar novo bairro
const criarBairro = async (req, res) => {
  try {
    const resultado = await bairroService.criar(req.body);
    res.status(201).json(resultado);
  } catch (error) {
    console.error('Erro ao criar bairro:', error);
    if (error.message.includes('já existe')) {
      return res.status(409).json({
        success: false,
        error: 'Bairro já existe'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Erro interno do servidor',
      message: error.message
    });
  }
};

// PUT /api/bairros/:id - Atualizar bairro
const atualizarBairro = async (req, res) => {
  try {
    const { id } = req.params;
    const resultado = await bairroService.atualizar(id, req.body);
    res.json(resultado);
  } catch (error) {
    console.error('Erro ao atualizar bairro:', error);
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

// DELETE /api/bairros/:id - Deletar bairro
const deletarBairro = async (req, res) => {
  try {
    const { id } = req.params;
    const resultado = await bairroService.deletar(id);
    res.json(resultado);
  } catch (error) {
    console.error('Erro ao deletar bairro:', error);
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

// GET /api/bairros/:id/estatisticas - Obter estatísticas do bairro
const obterEstatisticas = async (req, res) => {
  try {
    const { id } = req.params;
    const resultado = await bairroService.obterEstatisticas(id);
    res.json(resultado);
  } catch (error) {
    console.error('Erro ao obter estatísticas:', error);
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

module.exports = {
  listarBairros,
  buscarBairroPorId,
  criarBairro,
  atualizarBairro,
  deletarBairro,
  obterEstatisticas
};