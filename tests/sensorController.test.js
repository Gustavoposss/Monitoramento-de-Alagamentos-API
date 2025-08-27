const request = require('supertest');
const app = require('../src/index');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

describe('Sensor Controller', () => {
  let testBairroId;
  let testSensorId;

  beforeAll(async () => {
    // Limpar banco de dados de teste
    await prisma.alerta.deleteMany();
    await prisma.leitura.deleteMany();
    await prisma.sensor.deleteMany();
    await prisma.bairro.deleteMany();

    // Criar bairro de teste
    const bairro = await prisma.bairro.create({
      data: {
        nome: 'Bairro Teste Sensores',
        latitude: -3.7319,
        longitude: -38.5267
      }
    });
    testBairroId = bairro.id;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('POST /api/sensores', () => {
    it('deve criar um novo sensor com dados válidos', async () => {
      const sensorData = {
        nome: 'Sensor Teste',
        tipo: 'pluviometro',
        localizacao: 'Rua Teste, 123',
        bairroId: testBairroId
      };

      const response = await request(app)
        .post('/api/sensores')
        .send(sensorData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.nome).toBe(sensorData.nome);
      expect(response.body.data.tipo).toBe(sensorData.tipo);
      expect(response.body.data.localizacao).toBe(sensorData.localizacao);
      expect(response.body.data.bairroId).toBe(testBairroId);
      expect(response.body.data.id).toBeDefined();

      testSensorId = response.body.data.id;
    });

    it('deve retornar erro 400 para dados inválidos', async () => {
      const sensorData = {
        nome: 'A', // Nome muito curto
        tipo: 'tipo_invalido', // Tipo inválido
        localizacao: 'Rua Teste, 123',
        bairroId: testBairroId
      };

      const response = await request(app)
        .post('/api/sensores')
        .send(sensorData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Dados inválidos');
    });

    it('deve retornar erro 404 para bairro inexistente', async () => {
      const fakeBairroId = '123e4567-e89b-12d3-a456-426614174000';
      const sensorData = {
        nome: 'Sensor Teste 2',
        tipo: 'pluviometro',
        localizacao: 'Rua Teste, 456',
        bairroId: fakeBairroId
      };

      const response = await request(app)
        .post('/api/sensores')
        .send(sensorData)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Bairro não encontrado');
    });

    it('deve retornar erro 409 para sensor duplicado no mesmo bairro', async () => {
      // Primeiro, criar um sensor
      const sensorData1 = {
        nome: 'Sensor Duplicado',
        tipo: 'pluviometro',
        localizacao: 'Rua Teste, 789',
        bairroId: testBairroId
      };

      const response1 = await request(app)
        .post('/api/sensores')
        .send(sensorData1);
      
      console.log('First sensor created:', response1.status, response1.body);

      // Agora tentar criar outro sensor com o mesmo nome no mesmo bairro
      const sensorData2 = {
        nome: 'Sensor Duplicado',
        tipo: 'nivel_agua',
        localizacao: 'Rua Teste, 999',
        bairroId: testBairroId
      };

      const response2 = await request(app)
        .post('/api/sensores')
        .send(sensorData2);

      console.log('Second sensor attempt:', response2.status, response2.body);

      expect(response2.status).toBe(409);
      expect(response2.body.success).toBe(false);
      expect(response2.body.error).toBe('Já existe um sensor com este nome neste bairro');
    });
  });

  describe('GET /api/sensores', () => {
    it('deve listar todos os sensores', async () => {
      const response = await request(app)
        .get('/api/sensores')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.total).toBeGreaterThan(0);
    });
  });

  describe('GET /api/sensores/:id', () => {
    it('deve buscar sensor por ID válido', async () => {
      const response = await request(app)
        .get(`/api/sensores/${testSensorId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(testSensorId);
      expect(response.body.data.nome).toBe('Sensor Teste');
      expect(response.body.data.bairro).toBeDefined();
    });

    it('deve retornar erro 400 para ID inválido', async () => {
      const response = await request(app)
        .get('/api/sensores/invalid-id')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('ID inválido');
    });

    it('deve retornar erro 404 para sensor não encontrado', async () => {
      const fakeId = '123e4567-e89b-12d3-a456-426614174000';
      const response = await request(app)
        .get(`/api/sensores/${fakeId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Sensor não encontrado');
    });
  });

  describe('GET /api/sensores/bairro/:bairroId', () => {
    it('deve listar sensores por bairro', async () => {
      const response = await request(app)
        .get(`/api/sensores/bairro/${testBairroId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.bairro).toBe('Bairro Teste Sensores');
      expect(response.body.total).toBeGreaterThan(0);
    });

    it('deve retornar erro 404 para bairro não encontrado', async () => {
      const fakeId = '123e4567-e89b-12d3-a456-426614174000';
      const response = await request(app)
        .get(`/api/sensores/bairro/${fakeId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Bairro não encontrado');
    });
  });

  describe('PUT /api/sensores/:id', () => {
    it('deve atualizar sensor com dados válidos', async () => {
      const updateData = {
        nome: 'Sensor Atualizado',
        tipo: 'nivel_agua',
        localizacao: 'Rua Atualizada, 123'
      };

      const response = await request(app)
        .put(`/api/sensores/${testSensorId}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.nome).toBe(updateData.nome);
      expect(response.body.data.tipo).toBe(updateData.tipo);
      expect(response.body.data.localizacao).toBe(updateData.localizacao);
    });

    it('deve retornar erro 404 para sensor não encontrado', async () => {
      const fakeId = '123e4567-e89b-12d3-a456-426614174000';
      const response = await request(app)
        .put(`/api/sensores/${fakeId}`)
        .send({ nome: 'Teste' })
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Sensor não encontrado');
    });
  });

  describe('DELETE /api/sensores/:id', () => {
    it('deve deletar sensor existente', async () => {
      const response = await request(app)
        .delete(`/api/sensores/${testSensorId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Sensor deletado com sucesso');
    });

    it('deve retornar erro 404 para sensor não encontrado', async () => {
      const response = await request(app)
        .delete(`/api/sensores/${testSensorId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Sensor não encontrado');
    });
  });
});
