> [!definicao]
>
> O **SonarQube** lê o código, aponta trechos suspeitos e soma quanto trabalho daria arrumar: a **dívida técnica**. O projeto usa uma ideia que cabe em qualquer sistema velho: não precisa pagar a dívida hoje. Basta **parar de aumentá-la**.

> [!analogia] A louça na pia
>
> A pia está cheia há dias, e ninguém tem três horas. O combinado da casa é outro: **quem usar um copo, lava o copo**. Ninguém encosta na pilha antiga. Em uma semana ela não cresceu, e sempre que alguém precisa de uma panela de lá, lava aquela também.

```animacao
louca-na-pia-sonarqube
```

## O programa antigo

Uma marcenaria calcula orçamentos com isto há dez anos:

```js src/orcamento-antigo.js
// Dez anos de pressa. Funciona, ninguém tem coragem de mexer, e quase não há testes.
export function calcular(p, cliente, tipo) {
  var total = 0
  var x = 0
  if (p != null) {
    if (tipo == 'mesa') {
      if (p.madeira == 'pinus') {
        total = p.largura * p.comprimento * 180
      } else if (p.madeira == 'carvalho') {
        total = p.largura * p.comprimento * 520
      } else {
        total = p.largura * p.comprimento * 300
      }
      if (p.gavetas > 0) {
        for (var i = 0; i < p.gavetas; i++) {
          total = total + 90
        }
      }
    } else if (tipo == 'armario') {
      if (p.madeira == 'pinus') {
        total = p.largura * p.altura * 210
      } else if (p.madeira == 'carvalho') {
        total = p.largura * p.altura * 610
      } else {
        total = p.largura * p.altura * 340
      }
      if (p.portas > 0) {
        for (var j = 0; j < p.portas; j++) {
          total = total + 140
        }
      }
    }
    if (cliente && cliente.antigo == true) {
      if (total > 1000) {
        total = total - total * 0.1
      } else {
        total = total - total * 0.05
      }
    }
  }
  return total
}

export function lerPedido(texto) {
  try {
    return JSON.parse(texto)
  } catch (e) {}
}
```

```js src/relatorio-antigo.js
export function linhaDaMesa(m) {
  let linha = ''
  linha += 'Produto: mesa; '
  linha += 'Madeira: ' + m.madeira + '; '
  linha += 'Largura: ' + m.largura.toFixed(2) + '; '
  linha += 'Prazo: ' + (m.urgente ? 7 : 30) + ' dias; '
  linha += 'Total: R$ ' + m.total.toFixed(2).replace('.', ',')
  if (m.observacao) {
    linha += '; Observação: ' + m.observacao.trim()
  }
  return linha
}

export function linhaDoArmario(a) {
  let linha = ''
  linha += 'Produto: armário; '
  linha += 'Madeira: ' + a.madeira + '; '
  linha += 'Largura: ' + a.largura.toFixed(2) + '; '
  linha += 'Prazo: ' + (a.urgente ? 7 : 30) + ' dias; '
  linha += 'Total: R$ ' + a.total.toFixed(2).replace('.', ',')
  if (a.observacao) {
    linha += '; Observação: ' + a.observacao.trim()
  }
  return linha
}
```

Existe um teste só:

```js testes/orcamento-antigo.test.js
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { calcular } from '../src/orcamento-antigo.js'

test('mesa de pinus com duas gavetas', () => {
  assert.equal(calcular({ madeira: 'pinus', largura: 1, comprimento: 2, gavetas: 2 }, null, 'mesa'), 540)
})
```

## As três histórias

| | O que muda | O que o portão deve fazer |
| --- | --- | --- |
| Legado | Nada: é a primeira foto | Abrir |
| Com pressa | Entra o cálculo do frete, sem teste | **Fechar**, e dizer por quê |
| Com calma | O mesmo frete, limpo e testado | Abrir, com o legado intacto |

## As pastas

```arvore
marcenaria/
├── compose.yaml  # o servidor e o banco dele
├── sonar-project.properties
├── src/
├── testes/
├── regras/  # a regra da casa, no ESLint
├── sonar/
│   ├── preparar.sh  # portão e projeto, como código
│   └── analisar.sh
├── versoes/  # com pressa e com calma
└── medir/  # três versões e pegadinhas
```

## O servidor

```yaml compose.yaml
name: ${PROJETO:-qualidade}

services:
  sonar:
    image: sonarqube:26.12.0.136340-community
    environment:
      SONAR_JDBC_URL: jdbc:postgresql://banco/sonar
      SONAR_JDBC_USERNAME: sonar
      SONAR_JDBC_PASSWORD: ${SENHA_BANCO:?crie o arquivo .env}
      SONAR_TELEMETRY_ENABLE: "false"
    ports: ["127.0.0.1:${PORTA_SONAR:-9000}:9000"]
    volumes: [dados:/opt/sonarqube/data, extensoes:/opt/sonarqube/extensions]
    networks: [casa]
    depends_on: { banco: { condition: service_healthy } }
    ulimits: { nofile: 131072, nproc: 8192 }
    mem_limit: 3g
  banco:
    image: postgres:17-alpine
    environment: { POSTGRES_USER: sonar, POSTGRES_DB: sonar, POSTGRES_PASSWORD: "${SENHA_BANCO}" }
    volumes: [banco:/var/lib/postgresql/data]
    networks: [casa]
    healthcheck: { test: [CMD, pg_isready, -U, sonar, -h, 127.0.0.1], interval: 3s, start_period: 20s }
    mem_limit: 512m

networks: { casa: {} }
volumes: { dados: {}, extensoes: {}, banco: {} }
```

```bash
printf 'SENHA_BANCO=%s\nSENHA_ADMIN=%s\n' "$(openssl rand -hex 16)" "Troque-$(openssl rand -hex 6)-Aa1!" > .env
npm ci --ignore-scripts
docker compose up -d
bash sonar/preparar.sh
```

A imagem ocupa 2,4 GB no disco, e o servidor usou 2,9 GB de memória no nosso teste. É a peça mais pesada do projeto, e uma por empresa costuma bastar. Se ele não subir no Linux, veja `sysctl vm.max_map_count`: a busca interna pede pelo menos 262144.

> [!nao] Reescrever tudo
>
> O programa antigo sabe coisas que ninguém lembra, como o desconto de cliente antigo. Quem joga fora perde essas regras e descobre **uma por uma**, pela reclamação. Mexa quando houver motivo, um pedaço por vez.

> [!atencao] Legado não é xingamento
>
> É código que dá dinheiro e que você não escreveu, ou escreveu com menos tempo. A pergunta útil não é “quem fez isso?”, e sim “**o que fazemos com a próxima linha?**”.
