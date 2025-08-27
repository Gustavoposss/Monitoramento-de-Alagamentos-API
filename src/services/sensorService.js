const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class SensorService {
  async listarTodos() {
    try {
      const sensores = await prisma.sensor.findMany({
        include: {
          bairro: {
            select: {
              id: true,
              nome: true,
              latitude: true,
              longitude: true
            }
          },
          _count: {
            select: {
              leituras: true
            }
          }
        },
        orderBy: {
          nome: 'asc'
        }
      });

      return {
        success: true,
        data: sensores,
        total: sensores.length
      };
    } catch (error) {
      throw new Error(`Erro ao listar sensores: ${error.message}`);
    }
  }

  async buscarPorId(id) {
    try {
      const sensor = await prisma.sensor.findUnique({
        where: { id },
        include: {
          bairro: {
            select: {
              id: true,
              nome: true,
              latitude: true,
              longitude: true
            }
          },
          leituras: {
            orderBy: {
              timestamp: 'desc'
            },
            take: 50
          }
        }
      });

      if (!sensor) {
        throw new Error('Sensor não encontrado');
      }

      return {
        success: true,
        data: sensor
      };
    } catch (error) {
      throw new Error(`Erro ao buscar sensor: ${error.message}`);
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

      const sensores = await prisma.sensor.findMany({
        where: { bairroId },
        include: {
          _count: {
            select: {
              leituras: true
            }
          }
        },
        orderBy: {
          nome: 'asc'
        }
      });

      return {
        success: true,
        data: sensores,
        bairro: bairro.nome,
        total: sensores.length
      };
    } catch (error) {
      throw new Error(`Erro ao listar sensores por bairro: ${error.message}`);
    }
  }

  async criar(dados) {
    try {
      const { nome, tipo, localizacao, bairroId } = dados;

      // Verificar se o bairro existe
      const bairro = await prisma.bairro.findUnique({
        where: { id: bairroId }
      });

      if (!bairro) {
        throw new Error('Bairro não encontrado');
      }

      // Verificar se já existe um sensor com o mesmo nome no bairro
      const sensorExistente = await prisma.sensor.findFirst({
        where: {
          nome,
          bairroId
        }
      });

      if (sensorExistente) {
        throw new Error('Já existe um sensor com este nome neste bairro');
      }

      const novoSensor = await prisma.sensor.create({
        data: {
          nome,
          tipo,
          localizacao,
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
        data: novoSensor,
        message: 'Sensor criado com sucesso'
      };
    } catch (error) {
      // Verificar se é um erro de constraint única
      if (error.code === 'P2002' && error.meta?.target?.includes('nome')) {
        throw new Error('Já existe um sensor com este nome neste bairro');
      }
      throw new Error(`Erro ao criar sensor: ${error.message}`);
    }
  }

  async atualizar(id, dados) {
    try {
      const { nome, tipo, localizacao, bairroId } = dados;

      // Verificar se o sensor existe
      const sensorExistente = await prisma.sensor.findUnique({
        where: { id }
      });

      if (!sensorExistente) {
        throw new Error('Sensor não encontrado');
      }

      // Se estiver alterando o bairro, verificar se existe
      if (bairroId) {
        const bairro = await prisma.bairro.findUnique({
          where: { id: bairroId }
        });

        if (!bairro) {
          throw new Error('Bairro não encontrado');
        }
      }

      const sensorAtualizado = await prisma.sensor.update({
        where: { id },
        data: {
          nome: nome || sensorExistente.nome,
          tipo: tipo || sensorExistente.tipo,
          localizacao: localizacao || sensorExistente.localizacao,
          bairroId: bairroId || sensorExistente.bairroId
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
        data: sensorAtualizado,
        message: 'Sensor atualizado com sucesso'
      };
    } catch (error) {
      throw new Error(`Erro ao atualizar sensor: ${error.message}`);
    }
  }

  async deletar(id) {
    try {
      // Verificar se o sensor existe
      const sensorExistente = await prisma.sensor.findUnique({
        where: { id }
      });

      if (!sensorExistente) {
        throw new Error('Sensor não encontrado');
      }

      await prisma.sensor.delete({
        where: { id }
      });

      return {
        success: true,
        message: 'Sensor deletado com sucesso'
      };
    } catch (error) {
      throw new Error(`Erro ao deletar sensor: ${error.message}`);
    }
  }

  async registrarLeitura(sensorId, dados) {
    try {
      const { valor, unidade } = dados;

      // Verificar se o sensor existe
      const sensor = await prisma.sensor.findUnique({
        where: { id: sensorId },
        include: {
          bairro: true
        }
      });

      if (!sensor) {
        throw new Error('Sensor não encontrado');
      }

      const leitura = await prisma.leitura.create({
        data: {
          valor: parseFloat(valor),
          unidade,
          sensorId
        }
      });

      // Verificar se precisa gerar alerta baseado no tipo de sensor
      await this.verificarAlertas(sensor, valor, unidade);

      return {
        success: true,
        data: leitura,
        message: 'Leitura registrada com sucesso'
      };
    } catch (error) {
      throw new Error(`Erro ao registrar leitura: ${error.message}`);
    }
  }

  async verificarAlertas(sensor, valor, unidade) {
    try {
      let alertaGerado = false;
      let tipoAlerta = '';
      let mensagem = '';

      // Lógica de alertas baseada no tipo de sensor
      switch (sensor.tipo) {
        case 'pluviometro':
          if (valor > 50) { // Mais de 50mm de chuva
            tipoAlerta = 'CHUVA_FORTE';
            mensagem = `Chuva forte detectada no bairro ${sensor.bairro.nome}: ${valor}${unidade}`;
            alertaGerado = true;
          }
          break;
        case 'nivel_agua':
          if (valor > 100) { // Mais de 100cm de água
            tipoAlerta = 'ALERTA_ALAGAMENTO';
            mensagem = `Alagamento detectado no bairro ${sensor.bairro.nome}: ${valor}${unidade}`;
            alertaGerado = true;
          }
          break;
        case 'temperatura':
          if (valor > 35) { // Temperatura acima de 35°C
            tipoAlerta = 'TEMPERATURA_ALTA';
            mensagem = `Temperatura alta detectada no bairro ${sensor.bairro.nome}: ${valor}${unidade}`;
            alertaGerado = true;
          }
          break;
      }

      if (alertaGerado) {
        await prisma.alerta.create({
          data: {
            tipo: tipoAlerta,
            mensagem,
            bairroId: sensor.bairroId
          }
        });
      }
    } catch (error) {
      console.error('Erro ao verificar alertas:', error);
    }
  }

  async obterHistorico(sensorId, limite = 100) {
    try {
      const sensor = await prisma.sensor.findUnique({
        where: { id: sensorId },
        include: {
          bairro: {
            select: {
              nome: true
            }
          },
          leituras: {
            orderBy: {
              timestamp: 'desc'
            },
            take: parseInt(limite)
          }
        }
      });

      if (!sensor) {
        throw new Error('Sensor não encontrado');
      }

      return {
        success: true,
        data: sensor
      };
    } catch (error) {
      throw new Error(`Erro ao obter histórico: ${error.message}`);
    }
  }
}

module.exports = new SensorService();
