# 🌊 API de Monitoramento de Alagamentos - Fortaleza

## 📋 Descrição do Projeto

Este projeto implementa uma **API REST** para monitoramento e alerta de alagamentos em bairros de Fortaleza, integrando sensores pluviométricos com sistemas de notificação para a Defesa Civil e moradores de áreas vulneráveis.

### 🎯 Objetivo

Desenvolver uma solução de integração entre sistemas heterogêneos para monitoramento em tempo real de condições climáticas e hidrológicas, gerando alertas automáticos para prevenir e mitigar os impactos de alagamentos na cidade de Fortaleza.

### 🏗️ Arquitetura da Solução

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Sensores IoT  │    │   API REST      │    │   Defesa Civil  │
│   (MQTT/HTTP)   │───▶│   Node.js       │───▶│   (Sistema      │
│                 │    │   + Prisma      │    │   Municipal)    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                              │
                              ▼
                       ┌─────────────────┐
                       │   PostgreSQL    │
                       │   (Supabase)    │
                       └─────────────────┘
                              │
                              ▼
                       ┌─────────────────┐
                       │   Aplicativo    │
                       │   Mobile/Web    │
                       └─────────────────┘
```

## 🚀 Tecnologias Utilizadas

- **Backend**: Node.js, Express.js
- **Banco de Dados**: PostgreSQL (Supabase)
- **ORM**: Prisma
- **Validação**: Joi
- **Testes**: Jest, Supertest
- **Protocolos**: REST/HTTP, MQTT (preparado)
- **Documentação**: Swagger/OpenAPI

## 📦 Instalação e Configuração

### Pré-requisitos

- Node.js (versão 16 ou superior)
- PostgreSQL ou conta no Supabase
- Git

### Passos para Instalação

1. **Clone o repositório**
   ```bash
   git clone <url-do-repositorio>
   cd Tecnicas_de_Integracao_de_Sistemas_(N703)
   ```

2. **Instale as dependências**
   ```bash
   npm install
   ```

3. **Configure as variáveis de ambiente**
   ```bash
   cp env.example .env
   ```
   
   Edite o arquivo `.env` com suas configurações:
   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/alagamentos_db"
   DIRECT_URL="postgresql://username:password@localhost:5432/alagamentos_db"
   PORT=3000
   NODE_ENV=development
   ```

4. **Configure o banco de dados**
   ```bash
   npx prisma generate
   npx prisma migrate dev
   ```

5. **Execute os testes**
   ```bash
   npm test
   ```

6. **Inicie o servidor**
   ```bash
   npm run dev
   ```

## 📚 Documentação da API

### Base URL
```
http://localhost:3000
```

### Endpoints Principais

#### 🏘️ Bairros (`/api/bairros`)

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/bairros` | Listar todos os bairros |
| GET | `/api/bairros/:id` | Buscar bairro por ID |
| GET | `/api/bairros/:id/estatisticas` | Estatísticas do bairro |
| POST | `/api/bairros` | Criar novo bairro |
| PUT | `/api/bairros/:id` | Atualizar bairro |
| DELETE | `/api/bairros/:id` | Deletar bairro |

#### 📡 Sensores (`/api/sensores`)

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/sensores` | Listar todos os sensores |
| GET | `/api/sensores/:id` | Buscar sensor por ID |
| GET | `/api/sensores/bairro/:bairroId` | Sensores por bairro |
| POST | `/api/sensores` | Criar novo sensor |
| PUT | `/api/sensores/:id` | Atualizar sensor |
| DELETE | `/api/sensores/:id` | Deletar sensor |

#### 🚨 Alertas (`/api/alertas`)

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/alertas` | Listar todos os alertas |
| GET | `/api/alertas/:id` | Buscar alerta por ID |
| GET | `/api/alertas/bairro/:bairroId` | Alertas por bairro |
| GET | `/api/alertas/tipo/:tipo` | Alertas por tipo |
| GET | `/api/alertas/recentes/:horas?` | Alertas recentes |
| GET | `/api/alertas/estatisticas` | Estatísticas dos alertas |
| POST | `/api/alertas` | Criar novo alerta |
| DELETE | `/api/alertas/:id` | Deletar alerta |
| DELETE | `/api/alertas/limpar/:dias?` | Limpar alertas antigos |

### Exemplos de Uso

#### Criar um Bairro
```bash
curl -X POST http://localhost:3000/api/bairros \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "Praia do Futuro",
    "latitude": -3.7319,
    "longitude": -38.5267
  }'
```

#### Criar um Sensor
```bash
curl -X POST http://localhost:3000/api/sensores \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "Sensor Pluviométrico 01",
    "tipo": "pluviometro",
    "localizacao": "Rua dos Pescadores, 123",
    "bairroId": "uuid-do-bairro"
  }'
```

#### Criar um Alerta
```bash
curl -X POST http://localhost:3000/api/alertas \
  -H "Content-Type: application/json" \
  -d '{
    "tipo": "CHUVA_FORTE",
    "mensagem": "Chuva forte detectada com intensidade de 60mm/h",
    "bairroId": "uuid-do-bairro"
  }'
```

## 🧪 Testes

### Executar Todos os Testes
```bash
npm test
```

### Executar Testes com Coverage
```bash
npm run test:coverage
```

### Executar Testes Específicos
```bash
npm test -- --testNamePattern="Bairro Controller"
```

## 📊 Estrutura do Banco de Dados

### Tabelas Principais

#### Bairro
- `id` (UUID, PK)
- `nome` (String, Unique)
- `latitude` (Float)
- `longitude` (Float)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

#### Sensor
- `id` (UUID, PK)
- `nome` (String)
- `tipo` (String: pluviometro, nivel_agua, temperatura, umidade)
- `localizacao` (String)
- `bairroId` (UUID, FK)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

#### Leitura
- `id` (UUID, PK)
- `valor` (Float)
- `unidade` (String)
- `timestamp` (DateTime)
- `sensorId` (UUID, FK)

#### Alerta
- `id` (UUID, PK)
- `tipo` (String: CHUVA_FORTE, ALERTA_ALAGAMENTO, TEMPERATURA_ALTA, MANUTENCAO)
- `mensagem` (String)
- `timestamp` (DateTime)
- `bairroId` (UUID, FK)

## 🔧 Funcionalidades Implementadas

### ✅ Requisitos Obrigatórios Atendidos

1. **✅ API que integra no mínimo dois sistemas distintos**
   - Sistema de Sensores IoT
   - Sistema da Defesa Civil
   - Sistema de Notificações

2. **✅ Pelo menos dois endpoints funcionais**
   - 15+ endpoints implementados
   - CRUD completo para Bairros, Sensores e Alertas

3. **✅ Pelo menos um protocolo de comunicação**
   - REST/HTTP implementado
   - Preparado para MQTT

4. **✅ Tratamento de erros e exceções**
   - Validação com Joi
   - Middleware de tratamento de erros
   - Respostas padronizadas

5. **✅ Pelo menos um teste unitário para cada endpoint principal**
   - 30+ testes implementados
   - Cobertura de testes abrangente

6. **✅ Documentação clara e padronizada**
   - README.md completo
   - Documentação de endpoints
   - Exemplos de uso

### 🎯 Funcionalidades Específicas

- **Monitoramento em Tempo Real**: Leituras de sensores com timestamp
- **Sistema de Alertas Automáticos**: Baseado em thresholds configuráveis
- **Estatísticas e Relatórios**: Dados agregados por bairro e período
- **Validação Robusta**: Validação de dados de entrada
- **API RESTful**: Endpoints padronizados e intuitivos
- **Tratamento de Erros**: Respostas de erro consistentes
- **Testes Automatizados**: Suite completa de testes

## 🌍 Impacto Social e ODS 11

Este projeto contribui diretamente para o **ODS 11 - Cidades e Comunidades Sustentáveis**, especificamente:

- **11.5**: Reduzir significativamente o número de mortes e pessoas afetadas por desastres
- **11.6**: Reduzir o impacto ambiental negativo per capita das cidades
- **11.b**: Aumentar o número de cidades e assentamentos humanos que implementam políticas e planos integrados

### Benefícios para Fortaleza

1. **Prevenção de Alagamentos**: Alertas antecipados para moradores
2. **Redução de Danos**: Minimização de perdas materiais e humanas
3. **Gestão Municipal**: Dados para planejamento urbano
4. **Resposta Emergencial**: Coordenação da Defesa Civil
5. **Conscientização**: Educação da população sobre riscos

## 📁 Estrutura do Projeto

```
├── src/
│   ├── controllers/     # Controladores da API
│   ├── services/        # Lógica de negócio
│   ├── routes/          # Definição de rotas
│   ├── validations/     # Schemas de validação
│   └── index.js         # Arquivo principal
├── prisma/
│   ├── schema.prisma    # Schema do banco
│   └── migrations/      # Migrações
├── tests/               # Testes unitários
├── docs/                # Documentação adicional
├── postman/             # Coleção do Postman
└── README.md           # Este arquivo
```

## 🚀 Como Executar

### Desenvolvimento
```bash
npm run dev
```

### Produção
```bash
npm start
```

### Testes
```bash
npm test
```

---

**Desenvolvido para a disciplina de Técnicas de Integração de Sistemas (N703)**
