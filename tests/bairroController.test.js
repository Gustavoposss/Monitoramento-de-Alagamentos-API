const request = require('supertest');
const app = require('../src/index');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

describe('Bairro Controller', () => {
  let testBairroId;

  beforeAll(async () => {
    // Limpar banco de dados de teste
    await prisma.alerta.deleteMany();
    await prisma.leitura.deleteMany();
    await prisma.sensor.deleteMany();
    await prisma.bairro.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('POST /api/bairros', () => {
    it('deve criar um novo bairro com dados válidos', async () => {
      const bairroData = {
        nome: 'Teste Bairro',
        latitude: -3.7319,
        longitude: -38.5267
      };

      const response = await request(app)
        .post('/api/bairros')
        .send(bairroData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.nome).toBe(bairroData.nome);
      expect(response.body.data.latitude).toBe(bairroData.latitude);
      expect(response.body.data.longitude).toBe(bairroData.longitude);
      expect(response.body.data.id).toBeDefined();

      testBairroId = response.body.data.id;
    });

    it('deve retornar erro 400 para dados inválidos', async () => {
      const bairroData = {
        nome: 'A', // Nome muito curto
        latitude: 100, // Latitude inválida
        longitude: -38.5267
      };

      const response = await request(app)
        .post('/api/bairros')
        .send(bairroData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Dados inválidos');
    });

    it('deve retornar erro 409 para bairro duplicado', async () => {
      const bairroData = {
        nome: 'Teste Bairro',
        latitude: -3.7319,
        longitude: -38.5267
      };

      const response = await request(app)
        .post('/api/bairros')
        .send(bairroData)
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Bairro já existe');
    });
  });

  describe('GET /api/bairros', () => {
    it('deve listar todos os bairros', async () => {
      const response = await request(app)
        .get('/api/bairros')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.total).toBeGreaterThan(0);
    });
  });

  describe('GET /api/bairros/:id', () => {
    it('deve buscar bairro por ID válido', async () => {
      const response = await request(app)
        .get(`/api/bairros/${testBairroId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(testBairroId);
      expect(response.body.data.nome).toBe('Teste Bairro');
    });

    it('deve retornar erro 400 para ID inválido', async () => {
      const response = await request(app)
        .get('/api/bairros/invalid-id')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('ID inválido');
    });

    it('deve retornar erro 404 para bairro não encontrado', async () => {
      const fakeId = '123e4567-e89b-12d3-a456-426614174000';
      const response = await request(app)
        .get(`/api/bairros/${fakeId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Bairro não encontrado');
    });
  });

  describe('PUT /api/bairros/:id', () => {
    it('deve atualizar bairro com dados válidos', async () => {
      const updateData = {
        nome: 'Bairro Atualizado',
        latitude: -3.7500,
        longitude: -38.5000
      };

      const response = await request(app)
        .put(`/api/bairros/${testBairroId}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.nome).toBe(updateData.nome);
      expect(response.body.data.latitude).toBe(updateData.latitude);
      expect(response.body.data.longitude).toBe(updateData.longitude);
    });

    it('deve retornar erro 404 para bairro não encontrado', async () => {
      const fakeId = '123e4567-e89b-12d3-a456-426614174000';
      const response = await request(app)
        .put(`/api/bairros/${fakeId}`)
        .send({ nome: 'Teste' })
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Bairro não encontrado');
    });
  });

  describe('GET /api/bairros/:id/estatisticas', () => {
    it('deve obter estatísticas do bairro', async () => {
      const response = await request(app)
        .get(`/api/bairros/${testBairroId}/estatisticas`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('totalSensores');
      expect(response.body.data).toHaveProperty('sensoresAtivos');
      expect(response.body.data).toHaveProperty('alertas24h');
      expect(response.body.data).toHaveProperty('ultimaAtualizacao');
    });
  });

  describe('DELETE /api/bairros/:id', () => {
    it('deve deletar bairro existente', async () => {
      const response = await request(app)
        .delete(`/api/bairros/${testBairroId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Bairro deletado com sucesso');
    });

    it('deve retornar erro 404 para bairro não encontrado', async () => {
      const response = await request(app)
        .delete(`/api/bairros/${testBairroId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Bairro não encontrado');
    });
  });
});
