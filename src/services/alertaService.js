const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class AlertaService {
  async listarTodos() {
    try {
      const alertas = await prisma.alerta.findMany({
        include: {
          bairro: {
            select: {
              id: true,
              nome: true,
              latitude: true,
              longitude: true
            }
          }
        },
        orderBy: {
          timestamp: 'desc'
        }
      });

      return {
        success: true,
        data: alertas,
        total: alertas.length
      };
    } catch (error) {
      throw new Error(`Erro ao listar alertas: ${error.message}`);
    }
  }

  async buscarPorId(id) {
    try {
      const alerta = await prisma.alerta.findUnique({
        where: { id },
        include: {
          bairro: {
            select: {
              id: true,
              nome: true,
              latitude: true,
              longitude: true
            }
          }
        }
      });

      if (!alerta) {
        throw new Error('Alerta não encontrado');
      }

      return {
        success: true,
        data: alerta
      };
    } catch (error) {
      throw new Error(`Erro ao buscar alerta: ${error.message}`);
    }
  }

  async listarPorBairro(bairroId) {
    try {
      // Verificar se o bairro existe
      const bairro = await prisma.bairro.findUnique({
        where: { id: bairroId }
      });

      if (!bairro) {
        throw new Error('Bairro não encontrado');
      }

      const alertas = await prisma.alerta.findMany({
        where: { bairroId },
        orderBy: {
          timestamp: 'desc'
        }
      });

      return {
        success: true,
        data: alertas,
        bairro: bairro.nome,
        total: alertas.length
      };
    } catch (error) {
      throw new Error(`Erro ao listar alertas por bairro: ${error.message}`);
    }
  }

  async listarPorTipo(tipo) {
    try {
      const alertas = await prisma.alerta.findMany({
        where: { tipo },
        include: {
          bairro: {
            select: {
              id: true,
              nome: true,
              latitude: true,
              longitude: true
            }
          }
        },
        orderBy: {
          timestamp: 'desc'
        }
      });

      return {
        success: true,
        data: alertas,
        tipo,
        total: alertas.length
      };
    } catch (error) {
      throw new Error(`Erro ao listar alertas por tipo: ${error.message}`);
    }
  }

  async listarRecentes(horas = 24) {
    try {
      const dataLimite = new Date(Date.now() - horas * 60 * 60 * 1000);

      const alertas = await prisma.alerta.findMany({
        where: {
          timestamp: {
            gte: dataLimite
          }
        },
        include: {
          bairro: {
            select: {
              id: true,
              nome: true,
              latitude: true,
              longitude: true
            }
          }
        },
        orderBy: {
          timestamp: 'desc'
        }
      });

      return {
        success: true,
        data: alertas,
        periodo: `${horas} horas`,
        total: alertas.length
      };
    } catch (error) {
      throw new Error(`Erro ao listar alertas recentes: ${error.message}`);
    }
  }

  async criar(dados) {
    try {
      const { tipo, mensagem, bairroId } = dados;

      // Verificar se o bairro existe
      const bairro = await prisma.bairro.findUnique({
        where: { id: bairroId }
      });

      if (!bairro) {
        throw new Error('Bairro não encontrado');
      }

      const novoAlerta = await prisma.alerta.create({
        data: {
          tipo,
          mensagem,
          bairroId
        },
        include: {
          bairro: {
            select: {
              id: true,
              nome: true
            }
          }
        }
      });

      return {
        success: true,
        data: novoAlerta,
        message: 'Alerta criado com sucesso'
      };
    } catch (error) {
      throw new Error(`Erro ao criar alerta: ${error.message}`);
    }
  }

  async deletar(id) {
    try {
      // Verificar se o alerta existe
      const alertaExistente = await prisma.alerta.findUnique({
        where: { id }
      });

      if (!alertaExistente) {
        throw new Error('Alerta não encontrado');
      }

      await prisma.alerta.delete({
        where: { id }
      });

      return {
        success: true,
        message: 'Alerta deletado com sucesso'
      };
    } catch (error) {
      throw new Error(`Erro ao deletar alerta: ${error.message}`);
    }
  }

  async obterEstatisticas() {
    try {
      const totalAlertas = await prisma.alerta.count();
      
      const alertas24h = await prisma.alerta.count({
        where: {
          timestamp: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
          }
        }
      });

      const alertasPorTipo = await prisma.alerta.groupBy({
        by: ['tipo'],
        _count: {
          tipo: true
        }
      });

      const alertasPorBairro = await prisma.alerta.groupBy({
        by: ['bairroId'],
        _count: {
          bairroId: true
        }
      });

      // Buscar nomes dos bairros separadamente
      const bairrosComAlertas = await Promise.all(
        alertasPorBairro.map(async (item) => {
          const bairro = await prisma.bairro.findUnique({
            where: { id: item.bairroId },
            select: { nome: true }
          });
          return {
            bairroId: item.bairroId,
            nome: bairro?.nome || 'Bairro não encontrado',
            total: item._count.bairroId
          };
        })
      );

      return {
        success: true,
        data: {
          totalAlertas,
          alertas24h,
          alertasPorTipo,
          alertasPorBairro: bairrosComAlertas,
          ultimaAtualizacao: new Date().toISOString()
        }
      };
    } catch (error) {
      throw new Error(`Erro ao obter estatísticas: ${error.message}`);
    }
  }

  async limparAlertasAntigos(dias = 30) {
    try {
      const dataLimite = new Date(Date.now() - dias * 24 * 60 * 60 * 1000);

      const alertasDeletados = await prisma.alerta.deleteMany({
        where: {
          timestamp: {
            lt: dataLimite
          }
        }
      });

      return {
        success: true,
        message: `${alertasDeletados.count} alertas antigos foram removidos`,
        alertasRemovidos: alertasDeletados.count
      };
    } catch (error) {
      throw new Error(`Erro ao limpar alertas antigos: ${error.message}`);
    }
  }
}

module.exports = new AlertaService();
