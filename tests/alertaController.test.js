const request = require('supertest');
const app = require('../src/index');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

describe('Alerta Controller', () => {
  let testBairroId;
  let testAlertaId;

  beforeAll(async () => {
    // Limpar banco de dados de teste
    await prisma.alerta.deleteMany();
    await prisma.leitura.deleteMany();
    await prisma.sensor.deleteMany();
    await prisma.bairro.deleteMany();

    // Criar bairro de teste
    const bairro = await prisma.bairro.create({
      data: {
        nome: 'Bairro Teste Alertas',
        latitude: -3.7319,
        longitude: -38.5267
      }
    });
    testBairroId = bairro.id;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('POST /api/alertas', () => {
    it('deve criar um novo alerta com dados válidos', async () => {
      const alertaData = {
        tipo: 'CHUVA_FORTE',
        mensagem: 'Chuva forte detectada no bairro com intensidade de 60mm/h',
        bairroId: testBairroId
      };

      const response = await request(app)
        .post('/api/alertas')
        .send(alertaData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.tipo).toBe(alertaData.tipo);
      expect(response.body.data.mensagem).toBe(alertaData.mensagem);
      expect(response.body.data.bairroId).toBe(testBairroId);
      expect(response.body.data.id).toBeDefined();

      testAlertaId = response.body.data.id;
    });

    it('deve retornar erro 400 para dados inválidos', async () => {
      const alertaData = {
        tipo: 'TIPO_INVALIDO', // Tipo inválido
        mensagem: 'Muito curta', // Mensagem muito curta
        bairroId: testBairroId
      };

      const response = await request(app)
        .post('/api/alertas')
        .send(alertaData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Dados inválidos');
    });

    it('deve retornar erro 404 para bairro inexistente', async () => {
      const fakeBairroId = '123e4567-e89b-12d3-a456-426614174000';
      const alertaData = {
        tipo: 'ALERTA_ALAGAMENTO',
        mensagem: 'Alagamento detectado no bairro com nível de água elevado',
        bairroId: fakeBairroId
      };

      const response = await request(app)
        .post('/api/alertas')
        .send(alertaData)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Bairro não encontrado');
    });
  });

  describe('GET /api/alertas', () => {
    it('deve listar todos os alertas', async () => {
      const response = await request(app)
        .get('/api/alertas')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.total).toBeGreaterThan(0);
    });
  });

  describe('GET /api/alertas/:id', () => {
    it('deve buscar alerta por ID válido', async () => {
      const response = await request(app)
        .get(`/api/alertas/${testAlertaId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(testAlertaId);
      expect(response.body.data.tipo).toBe('CHUVA_FORTE');
      expect(response.body.data.bairro).toBeDefined();
    });

    it('deve retornar erro 400 para ID inválido', async () => {
      const response = await request(app)
        .get('/api/alertas/invalid-id')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('ID inválido');
    });

    it('deve retornar erro 404 para alerta não encontrado', async () => {
      const fakeId = '123e4567-e89b-12d3-a456-426614174000';
      const response = await request(app)
        .get(`/api/alertas/${fakeId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Alerta não encontrado');
    });
  });

  describe('GET /api/alertas/bairro/:bairroId', () => {
    it('deve listar alertas por bairro', async () => {
      const response = await request(app)
        .get(`/api/alertas/bairro/${testBairroId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.bairro).toBe('Bairro Teste Alertas');
      expect(response.body.total).toBeGreaterThan(0);
    });

    it('deve retornar erro 404 para bairro não encontrado', async () => {
      const fakeId = '123e4567-e89b-12d3-a456-426614174000';
      const response = await request(app)
        .get(`/api/alertas/bairro/${fakeId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Bairro não encontrado');
    });
  });

  describe('GET /api/alertas/tipo/:tipo', () => {
    it('deve listar alertas por tipo', async () => {
      const response = await request(app)
        .get('/api/alertas/tipo/CHUVA_FORTE')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.tipo).toBe('CHUVA_FORTE');
      expect(response.body.total).toBeGreaterThan(0);
    });
  });

  describe('GET /api/alertas/recentes/:horas?', () => {
    it('deve listar alertas recentes (padrão 24h)', async () => {
      const response = await request(app)
        .get('/api/alertas/recentes')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.periodo).toBe('24 horas');
    });

    it('deve listar alertas recentes com período personalizado', async () => {
      const response = await request(app)
        .get('/api/alertas/recentes/12')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.periodo).toBe('12 horas');
    });
  });

  describe('GET /api/alertas/estatisticas', () => {
    it('deve obter estatísticas dos alertas', async () => {
      const response = await request(app)
        .get('/api/alertas/estatisticas')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('totalAlertas');
      expect(response.body.data).toHaveProperty('alertas24h');
      expect(response.body.data).toHaveProperty('alertasPorTipo');
      expect(response.body.data).toHaveProperty('alertasPorBairro');
      expect(response.body.data).toHaveProperty('ultimaAtualizacao');
    });
  });

  describe('DELETE /api/alertas/:id', () => {
    it('deve deletar alerta existente', async () => {
      const response = await request(app)
        .delete(`/api/alertas/${testAlertaId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Alerta deletado com sucesso');
    });

    it('deve retornar erro 404 para alerta não encontrado', async () => {
      const response = await request(app)
        .delete(`/api/alertas/${testAlertaId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Alerta não encontrado');
    });
  });

  describe('DELETE /api/alertas/limpar/:dias?', () => {
    it('deve limpar alertas antigos', async () => {
      const response = await request(app)
        .delete('/api/alertas/limpar/30')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body).toHaveProperty('alertasRemovidos');
    });
  });
});
