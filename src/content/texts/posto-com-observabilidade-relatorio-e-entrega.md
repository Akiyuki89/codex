> [!definicao]
>
> Um **relatório sem culpados** parte de uma ideia simples: a pessoa fez o que parecia certo com o que sabia. Se foi possível errar, o sistema deixou. Procuramos o que mudar **no sistema**, e as pessoas contam a verdade porque não vão pagar por ela.

> [!analogia] A caixa-preta do avião
>
> Depois de um acidente, os investigadores não começam pelo nome do piloto. Eles ouvem a gravação, montam a ordem dos fatos e perguntam o que confundiu a cabine. Por isso os outros pilotos **contam os sustos** que tiveram, e o avião seguinte é mais seguro.

```animacao
caixa-preta-do-aviao-observabilidade
```

## O relatório

```text relatorio/agenda-parada.md
# A agenda ficou 78 segundos sem atender

**Efeito:** do segundo 5 ao 78, quase ninguém conseguiu ver vagas nem marcar. 6.409 pedidos receberam erro.
**Detecção:** pelo alerta da promessa, 16 segundos depois do começo. Nenhuma queixa de cliente.

## Linha do tempo

| Segundo | O que aconteceu |
| --- | --- |
| 0 | A empresa de mensagens passa a levar 3 s por SMS |
| 11 | As 10 conexões do banco em uso, e 194 pedidos na fila |
| 16 | O alerta toca |
| 72 | 100% das respostas ruins, inclusive de quem só queria ver as vagas |
| 78 | A empresa de mensagens volta, e a agenda volta junto |

## Por que aconteceu

O SMS era enviado com a transação aberta, e cada marcação segurava uma conexão até ele responder. Com 3 s por envio e 10 conexões, cabem 3 marcações por segundo. Chegavam 20.

## Por que não vimos antes

- O teste de integração não manda SMS: o código tinha um `if` para isso.
- O teste de carga usava um serviço de mensagens sempre rápido.

## O que ajudou

- A métrica da fila de conexões apontou o lugar em um minuto.

## O que muda

| Mudança | Dono | Até | Prova |
| --- | --- | --- | --- |
| Enviar o SMS fora da transação | Equipe da agenda | feito | `medir/incidente.sh atual` |
| Rodar a carga também com o SMS lento | Equipe da agenda | 1 semana | O defeito antigo precisa ser pego |
| Alerta para avisos atrasados | Plantão | 2 semanas | Parar o SMS em homologação |
```

## Como ele foi escrito

- **“Efeito” vem primeiro**, e fala do cliente, não do servidor.
- **A linha do tempo só tem fatos** com hora. “Alguém esqueceu” é julgamento, e não fato.
- **“Por que não vimos antes” é a parte mais valiosa.** Ela melhora os testes, e a causa só melhora uma linha.
- **Cada mudança tem prova.** Sem ela, “melhorar o monitoramento” fica aberto para sempre.

## A esteira

```bash
cd agenda && npm ci --ignore-scripts
npm run unidade                               # 0,2 s
npm run integracao && npm run contrato        # 0,6 s, com um PostgreSQL de teste
cd .. && node --test lembretes/lembretes.test.ts
docker compose up -d --build --wait
node testes/ponta.mjs                         # 18 s, contando a subida
k6 run medir/carga.js                         # 20 s
```

A ordem importa. Uma data errada é acusada em dois décimos de segundo, sem ninguém esperar o conjunto subir.

A lista de comandos vive aqui:

```json agenda/package.json
{
  "name": "agenda-de-vacinas",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "unidade": "node --test testes/unidade.test.ts",
    "integracao": "node --test testes/integracao.test.ts",
    "contrato": "node --test testes/contrato.test.ts"
  },
  "dependencies": { "pg": "8.23.1", "prom-client": "15.1.3" }
}
```

```dockerfile agenda/Dockerfile
FROM node:24-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund
COPY src ./src
USER node
CMD ["node", "src/main.ts"]
```

E o ponta a ponta e a carga partem destas vagas:

```sql testes/vagas.sql
-- Trinta dias de agenda, com vaga de sobra para os testes.
INSERT INTO horarios
SELECT dia::date, to_char(hora, 'FM00') || ':00', 100000
FROM generate_series(current_date, current_date + 30, '1 day') dia, generate_series(8, 17) hora;
-- Amanhã já tem vinte mil marcações: o tamanho de uma cidade em campanha.
INSERT INTO marcacoes (cartao, vacina, dia, hora, avisada_em)
SELECT 'cidade-' || n, 'gripe', current_date + 1, to_char(8 + n % 10, 'FM00') || ':00', now() FROM generate_series(1, 20000) n;
```

## Antes do primeiro dia

- [ ] Promessa combinada com o posto, por escrito
- [ ] As cinco camadas na esteira, e a carga também com o SMS lento
- [ ] Alerta da promessa ligado a um telefone
- [ ] Alerta para avisos parados há mais de dez minutos
- [ ] Senha do banco fora do `compose.yaml`
- [ ] Um simulado de incidente marcado, com quem nunca viu o código
- [ ] Modelo de relatório pronto, para ninguém inventar às pressas

## Para ir além

1. **O décimo defeito.** Plante um que já aconteceu na sua equipe e veja qual camada o pega. Se nenhuma pegar, escreva o teste.
2. **Aviso repetido.** O SMS pode sair duas vezes se o serviço cair entre o envio e o `UPDATE`. Escreva o teste e decida se isso importa.
3. **O pedido por dentro.** Junte os rastros do projeto de [OpenTelemetry](/tecnologias/opentelemetry). A espera dentro da transação apareceria na primeira olhada.

> [!atencao] O que ficou de fora
>
> Um incidente provocado é mais limpo que um real: uma causa só, com hora marcada. As equipes e os prazos do relatório são inventados, e os números são da nossa medição. Também não há teste de tela nem de acessibilidade, que uma agenda pública precisa ter.
