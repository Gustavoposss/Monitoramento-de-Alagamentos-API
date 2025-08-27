# 📚 Documentação Técnica da API

## Visão Geral

A API de Monitoramento de Alagamentos de Fortaleza é uma solução RESTful desenvolvida em Node.js que integra sensores IoT com sistemas municipais para monitoramento e alerta de condições climáticas e hidrológicas.

## Arquitetura

### Camadas da Aplicação

```
┌─────────────────────────────────────┐
│           Controllers               │ ← Camada de Controle
├─────────────────────────────────────┤
│            Services                 │ ← Camada de Negócio
├─────────────────────────────────────┤
│            Routes                   │ ← Camada de Roteamento
├─────────────────────────────────────┤
│         Validations                 │ ← Camada de Validação
├─────────────────────────────────────┤
│         Middleware                  │ ← Camada de Middleware
└─────────────────────────────────────┘
```

### Fluxo de Dados

1. **Request** → Middleware (CORS, Body Parser)
2. **Route** → Validação (Joi)
3. **Controller** → Service (Lógica de Negócio)
4. **Service** → Prisma (Banco de Dados)
5. **Response** → Cliente

## Endpoints Detalhados

### 🏘️ Bairros

#### `GET /api/bairros`
Lista todos os bairros cadastrados.

**Resposta:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "nome": "Praia do Futuro",
      "latitude": -3.7319,
      "longitude": -38.5267,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z",
      "_count": {
        "sensores": 2,
        "alertas": 5
      }
    }
  ],
  "total": 1
}
```

#### `POST /api/bairros`
Cria um novo bairro.

**Request Body:**
```json
{
  "nome": "Praia do Futuro",
  "latitude": -3.7319,
  "longitude": -38.5267
}
```

**Validações:**
- `nome`: String, 2-100 caracteres, obrigatório
- `latitude`: Number, -90 a 90, obrigatório
- `longitude`: Number, -180 a 180, obrigatório

### 📡 Sensores

#### `GET /api/sensores`
Lista todos os sensores.

**Resposta:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "nome": "Sensor Pluviométrico 01",
      "tipo": "pluviometro",
      "localizacao": "Rua dos Pescadores, 123",
      "bairroId": "uuid",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z",
      "bairro": {
        "id": "uuid",
        "nome": "Praia do Futuro",
        "latitude": -3.7319,
        "longitude": -38.5267
      },
      "_count": {
        "leituras": 150
      }
    }
  ],
  "total": 1
}
```

#### `POST /api/sensores`
Cria um novo sensor.

**Request Body:**
```json
{
  "nome": "Sensor Pluviométrico 01",
  "tipo": "pluviometro",
  "localizacao": "Rua dos Pescadores, 123",
  "bairroId": "uuid"
}
```

**Tipos de Sensor:**
- `pluviometro`: Mede precipitação
- `nivel_agua`: Mede nível de água
- `temperatura`: Mede temperatura
- `umidade`: Mede umidade do ar

### 🚨 Alertas

#### `GET /api/alertas`
Lista todos os alertas.

**Resposta:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "tipo": "CHUVA_FORTE",
      "mensagem": "Chuva forte detectada com intensidade de 60mm/h",
      "timestamp": "2024-01-01T00:00:00.000Z",
      "bairroId": "uuid",
      "bairro": {
        "id": "uuid",
        "nome": "Praia do Futuro",
        "latitude": -3.7319,
        "longitude": -38.5267
      }
    }
  ],
  "total": 1
}
```

#### `POST /api/alertas`
Cria um novo alerta.

**Request Body:**
```json
{
  "tipo": "CHUVA_FORTE",
  "mensagem": "Chuva forte detectada com intensidade de 60mm/h",
  "bairroId": "uuid"
}
```

**Tipos de Alerta:**
- `CHUVA_FORTE`: Chuva intensa detectada
- `ALERTA_ALAGAMENTO`: Risco de alagamento
- `TEMPERATURA_ALTA`: Temperatura elevada
- `MANUTENCAO`: Manutenção necessária

## Códigos de Status HTTP

| Código | Descrição | Uso |
|--------|-----------|-----|
| 200 | OK | Requisição bem-sucedida |
| 201 | Created | Recurso criado com sucesso |
| 400 | Bad Request | Dados inválidos |
| 404 | Not Found | Recurso não encontrado |
| 409 | Conflict | Conflito (ex: duplicação) |
| 500 | Internal Server Error | Erro interno do servidor |

## Estrutura de Resposta

### Sucesso
```json
{
  "success": true,
  "data": {...},
  "message": "Operação realizada com sucesso"
}
```

### Erro
```json
{
  "success": false,
  "error": "Descrição do erro",
  "message": "Detalhes adicionais",
  "details": [
    {
      "field": "nome",
      "message": "Nome é obrigatório"
    }
  ]
}
```

## Validações

### Schemas Joi

Todos os endpoints que recebem dados utilizam validação com Joi:

```javascript
const bairroSchema = {
  criar: Joi.object({
    nome: Joi.string().min(2).max(100).required(),
    latitude: Joi.number().min(-90).max(90).required(),
    longitude: Joi.number().min(-180).max(180).required()
  })
};
```

### Middleware de Validação

```javascript
const validate = (schema, property = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property]);
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Dados inválidos',
        details: error.details
      });
    }
    req[property] = value;
    next();
  };
};
```

## Tratamento de Erros

### Middleware Global

```javascript
app.use((err, req, res, next) => {
  console.error('Erro na aplicação:', err);
  res.status(500).json({
    error: 'Erro interno do servidor',
    message: err.message
  });
});
```

### Rotas Não Encontradas

```javascript
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Rota não encontrada',
    path: req.originalUrl
  });
});
```

## Banco de Dados

### Schema Prisma

```prisma
model Bairro {
  id        String   @id @default(uuid())
  nome      String   @unique
  latitude  Float
  longitude Float
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  sensores  Sensor[]
  alertas   Alerta[]
}

model Sensor {
  id          String   @id @default(uuid())
  nome        String
  tipo        String
  localizacao String
  bairroId    String
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  bairro      Bairro   @relation(fields: [bairroId], references: [id], onDelete: Cascade)
  leituras    Leitura[]
}

model Leitura {
  id        String   @id @default(uuid())
  valor     Float
  unidade   String
  timestamp DateTime @default(now())
  sensorId  String
  sensor    Sensor   @relation(fields: [sensorId], references: [id], onDelete: Cascade)
}

model Alerta {
  id        String   @id @default(uuid())
  tipo      String
  mensagem  String
  timestamp DateTime @default(now())
  bairroId  String
  bairro    Bairro   @relation(fields: [bairroId], references: [id], onDelete: Cascade)
}
```

## Testes

### Estrutura de Testes

```
tests/
├── bairroController.test.js
├── sensorController.test.js
├── alertaController.test.js
└── setup.js
```

### Exemplo de Teste

```javascript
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
  });
});
```

## Configuração de Ambiente

### Variáveis de Ambiente

```env
# Banco de Dados
DATABASE_URL="postgresql://username:password@localhost:5432/alagamentos_db"
DIRECT_URL="postgresql://username:password@localhost:5432/alagamentos_db"

# Servidor
PORT=3000
NODE_ENV=development

# Logs
LOG_LEVEL=info
```

### Scripts NPM

```json
{
  "scripts": {
    "start": "node src/index.js",
    "dev": "nodemon src/index.js",
    "test": "jest",
    "test:coverage": "jest --coverage",
    "prisma:generate": "prisma generate",
    "prisma:migrate": "prisma migrate dev"
  }
}
```

## Segurança

### CORS
```javascript
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
  credentials: true
}));
```

### Validação de Entrada
- Todos os dados de entrada são validados com Joi
- Sanitização automática de dados
- Prevenção de injeção SQL via Prisma

### Rate Limiting (Recomendado)
```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100 // limite por IP
});

app.use(limiter);
```

## Monitoramento

### Logs
```javascript
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});
```

### Health Check
```javascript
app.get('/health', (req, res) => {
  res.json({
    service: 'API de Alagamentos',
    status: 'healthy',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});
```

## Deploy

### Produção
```bash
# Build
npm run build

# Start
npm start

# Variáveis de ambiente
NODE_ENV=production
PORT=3000
```

### Docker (Opcional)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature
3. Commit suas mudanças
4. Push para a branch
5. Abra um Pull Request

## Licença

Este projeto foi desenvolvido para fins educacionais na disciplina de Técnicas de Integração de Sistemas (N703).
