const Joi = require('joi');

// Middleware de validação genérico
const validate = (schema, property = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false, // Retorna todos os erros, não apenas o primeiro
      stripUnknown: true, // Remove campos não definidos no schema
      allowUnknown: false // Não permite campos desconhecidos
    });

    if (error) {
      const errorMessages = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));

      return res.status(400).json({
        success: false,
        error: 'Dados inválidos',
        details: errorMessages
      });
    }

    // Substitui os dados da requisição pelos dados validados
    req[property] = value;
    next();
  };
};

// Middleware específico para validação de ID (UUID)
const validateId = (req, res, next) => {
  const { id } = req.params;
  
  const schema = Joi.string().uuid().required().messages({
    'string.guid': 'ID deve ser um UUID válido',
    'any.required': 'ID é obrigatório'
  });

  const { error } = schema.validate(id);

  if (error) {
    return res.status(400).json({
      success: false,
      error: 'ID inválido',
      message: error.details[0].message
    });
  }

  next();
};

module.exports = {
  validate,
  validateId
};