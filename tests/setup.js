// Configuração global para testes
process.env.NODE_ENV = 'test';

// Aumentar timeout para operações de banco de dados
jest.setTimeout(10000);

// Suprimir logs durante os testes
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};
