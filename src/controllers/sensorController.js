const sensorService = require('../services/sensorService');

// GET /api/sensores - Listar todos os sensores
const listarSensores = async (req, res) => {
  try {
    const resultado = await sensorService.listarTodos();
    res.json(resultado);
  } catch (error) {
    console.error('Erro ao listar sensores:', error);
    res.status(500).json({
      success: false,
      error: 'Erro interno do servidor',
      message: error.message
    });
  }
};

// GET /api/sensores/:id - Buscar sensor por ID
const buscarSensorPorId = async (req, res) => {
  try {
    const { id } = req.params;
    const resultado = await sensorService.buscarPorId(id);
    res.json(resultado);
  } catch (error) {
    console.error('Erro ao buscar sensor:', error);
    if (error.message.includes('não encontrado')) {
      return res.status(404).json({
        success: false,
        error: 'Sensor não encontrado'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Erro interno do servidor',
      message: error.message
    });
  }
};

// GET /api/sensores/bairro/:bairroId - Listar sensores por bairro
const listarSensoresPorBairro = async (req, res) => {
  try {
    const { bairroId } = req.params;
    const resultado = await sensorService.listarPorBairro(bairroId);
    res.json(resultado);
  } catch (error) {
    console.error('Erro ao listar sensores por bairro:', error);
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

// POST /api/sensores - Criar novo sensor
const criarSensor = async (req, res) => {
  try {
    const resultado = await sensorService.criar(req.body);
    res.status(201).json(resultado);
  } catch (error) {
    console.error('Erro ao criar sensor:', error);
    if (error.message.includes('não encontrado')) {
      return res.status(404).json({
        success: false,
        error: 'Bairro não encontrado'
      });
    }
    if (error.message.includes('já existe')) {
      return res.status(409).json({
        success: false,
        error: 'Já existe um sensor com este nome neste bairro'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Erro interno do servidor',
      message: error.message
    });
  }
};

// PUT /api/sensores/:id - Atualizar sensor
const atualizarSensor = async (req, res) => {
  try {
    const { id } = req.params;
    const resultado = await sensorService.atualizar(id, req.body);
    res.json(resultado);
  } catch (error) {
    console.error('Erro ao atualizar sensor:', error);
    if (error.message.includes('não encontrado')) {
      return res.status(404).json({
        success: false,
        error: 'Sensor não encontrado'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Erro interno do servidor',
      message: error.message
    });
  }
};

// DELETE /api/sensores/:id - Deletar sensor
const deletarSensor = async (req, res) => {
  try {
    const { id } = req.params;
    const resultado = await sensorService.deletar(id);
    res.json(resultado);
  } catch (error) {
    console.error('Erro ao deletar sensor:', error);
    if (error.message.includes('não encontrado')) {
      return res.status(404).json({
        success: false,
        error: 'Sensor não encontrado'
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
  listarSensores,
  buscarSensorPorId,
  listarSensoresPorBairro,
  criarSensor,
  atualizarSensor,
  deletarSensor
};