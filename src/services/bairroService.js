const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class BairroService {
  async listarTodos() {
    try {
      const bairros = await prisma.bairro.findMany({
        include: {
          _count: {
            select: {
              sensores: true,
              alertas: true
            }
          }
        },
        orderBy: {
          nome: 'asc'
        }
      });

      return {
        success: true,
        data: bairros,
        total: bairros.length
      };
    } catch (error) {
      throw new Error(`Erro ao listar bairros: ${error.message}`);
    }
  }

  async buscarPorId(id) {
    try {
      const bairro = await prisma.bairro.findUnique({
        where: { id },
        include: {
          sensores: {
            include: {
              _count: {
                select: {
                  leituras: true
                }
              }
            }
          },
          alertas: {
            orderBy: {
              timestamp: 'desc'
            },
            take: 10
          }
        }
      });

      if (!bairro) {
        throw new Error('Bairro não encontrado');
      }

      return {
        success: true,
        data: bairro
      };
    } catch (error) {
      throw new Error(`Erro ao buscar bairro: ${error.message}`);
    }
  }

  async criar(dados) {
    try {
      const { nome, latitude, longitude } = dados;

      // Verificar se o bairro já existe
      const bairroExistente = await prisma.bairro.findUnique({
        where: { nome }
      });

      if (bairroExistente) {
        throw new Error('Bairro já existe');
      }

      const novoBairro = await prisma.bairro.create({
        data: {
          nome,
          latitude: parseFloat(latitude),
          longitude: parseFloat(longitude)
        }
      });

      return {
        success: true,
        data: novoBairro,
        message: 'Bairro criado com sucesso'
      };
    } catch (error) {
      throw new Error(`Erro ao criar bairro: ${error.message}`);
    }
  }

  async atualizar(id, dados) {
    try {
      const { nome, latitude, longitude } = dados;

      // Verificar se o bairro existe
      const bairroExistente = await prisma.bairro.findUnique({
        where: { id }
      });

      if (!bairroExistente) {
        throw new Error('Bairro não encontrado');
      }

      const bairroAtualizado = await prisma.bairro.update({
        where: { id },
        data: {
          nome: nome || bairroExistente.nome,
          latitude: latitude ? parseFloat(latitude) : bairroExistente.latitude,
          longitude: longitude ? parseFloat(longitude) : bairroExistente.longitude
        }
      });

      return {
        success: true,
        data: bairroAtualizado,
        message: 'Bairro atualizado com sucesso'
      };
    } catch (error) {
      throw new Error(`Erro ao atualizar bairro: ${error.message}`);
    }
  }

  async deletar(id) {
    try {
      // Verificar se o bairro existe
      const bairroExistente = await prisma.bairro.findUnique({
        where: { id }
      });

      if (!bairroExistente) {
        throw new Error('Bairro não encontrado');
      }

      await prisma.bairro.delete({
        where: { id }
      });

      return {
        success: true,
        message: 'Bairro deletado com sucesso'
      };
    } catch (error) {
      throw new Error(`Erro ao deletar bairro: ${error.message}`);
    }
  }

  async obterEstatisticas(id) {
    try {
      const bairro = await prisma.bairro.findUnique({
        where: { id },
        include: {
          sensores: {
            include: {
              leituras: {
                orderBy: {
                  timestamp: 'desc'
                },
                take: 1
              }
            }
          },
          alertas: {
            where: {
              timestamp: {
                gte: new Date(Date.now() - 24 * 60 * 60 * 1000) // Últimas 24h
              }
            }
          }
        }
      });

      if (!bairro) {
        throw new Error('Bairro não encontrado');
      }

      const estatisticas = {
        totalSensores: bairro.sensores.length,
        sensoresAtivos: bairro.sensores.filter(s => s.leituras.length > 0).length,
        alertas24h: bairro.alertas.length,
        ultimaAtualizacao: new Date().toISOString()
      };

      return {
        success: true,
        data: estatisticas
      };
    } catch (error) {
      throw new Error(`Erro ao obter estatísticas: ${error.message}`);
    }
  }
}

module.exports = new BairroService();
