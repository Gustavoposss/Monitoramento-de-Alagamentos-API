const Joi = require('joi');

// Schema para validação de Bairro
const bairroSchema = {
  criar: Joi.object({
    nome: Joi.string()
      .min(2)
      .max(100)
      .required()
      .messages({
        'string.min': 'Nome deve ter pelo menos 2 caracteres',
        'string.max': 'Nome deve ter no máximo 100 caracteres',
        'any.required': 'Nome é obrigatório'
      }),
    latitude: Joi.number()
      .min(-90)
      .max(90)
      .required()
      .messages({
        'number.min': 'Latitude deve estar entre -90 e 90',
        'number.max': 'Latitude deve estar entre -90 e 90',
        'any.required': 'Latitude é obrigatória'
      }),
    longitude: Joi.number()
      .min(-180)
      .max(180)
      .required()
      .messages({
        'number.min': 'Longitude deve estar entre -180 e 180',
        'number.max': 'Longitude deve estar entre -180 e 180',
        'any.required': 'Longitude é obrigatória'
      })
  }),

  atualizar: Joi.object({
    nome: Joi.string()
      .min(2)
      .max(100)
      .optional()
      .messages({
        'string.min': 'Nome deve ter pelo menos 2 caracteres',
        'string.max': 'Nome deve ter no máximo 100 caracteres'
      }),
    latitude: Joi.number()
      .min(-90)
      .max(90)
      .optional()
      .messages({
        'number.min': 'Latitude deve estar entre -90 e 90',
        'number.max': 'Latitude deve estar entre -90 e 90'
      }),
    longitude: Joi.number()
      .min(-180)
      .max(180)
      .optional()
      .messages({
        'number.min': 'Longitude deve estar entre -180 e 180',
        'number.max': 'Longitude deve estar entre -180 e 180'
      })
  })
};

// Schema para validação de Sensor
const sensorSchema = {
  criar: Joi.object({
    nome: Joi.string()
      .min(2)
      .max(100)
      .required()
      .messages({
        'string.min': 'Nome deve ter pelo menos 2 caracteres',
        'string.max': 'Nome deve ter no máximo 100 caracteres',
        'any.required': 'Nome é obrigatório'
      }),
    tipo: Joi.string()
      .valid('pluviometro', 'nivel_agua', 'temperatura', 'umidade')
      .required()
      .messages({
        'any.only': 'Tipo deve ser: pluviometro, nivel_agua, temperatura ou umidade',
        'any.required': 'Tipo é obrigatório'
      }),
    localizacao: Joi.string()
      .min(5)
      .max(200)
      .required()
      .messages({
        'string.min': 'Localização deve ter pelo menos 5 caracteres',
        'string.max': 'Localização deve ter no máximo 200 caracteres',
        'any.required': 'Localização é obrigatória'
      }),
    bairroId: Joi.string()
      .uuid()
      .required()
      .messages({
        'string.guid': 'ID do bairro deve ser um UUID válido',
        'any.required': 'ID do bairro é obrigatório'
      })
  }),

  atualizar: Joi.object({
    nome: Joi.string()
      .min(2)
      .max(100)
      .optional()
      .messages({
        'string.min': 'Nome deve ter pelo menos 2 caracteres',
        'string.max': 'Nome deve ter no máximo 100 caracteres'
      }),
    tipo: Joi.string()
      .valid('pluviometro', 'nivel_agua', 'temperatura', 'umidade')
      .optional()
      .messages({
        'any.only': 'Tipo deve ser: pluviometro, nivel_agua, temperatura ou umidade'
      }),
    localizacao: Joi.string()
      .min(5)
      .max(200)
      .optional()
      .messages({
        'string.min': 'Localização deve ter pelo menos 5 caracteres',
        'string.max': 'Localização deve ter no máximo 200 caracteres'
      }),
    bairroId: Joi.string()
      .uuid()
      .optional()
      .messages({
        'string.guid': 'ID do bairro deve ser um UUID válido'
      })
  })
};

module.exports = {
  bairroSchema,
  sensorSchema
};