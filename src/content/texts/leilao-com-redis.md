> [!definicao]
>
> Um **leilão ao vivo** pela internet. Cada lote tem um prazo, um preço que só sobe e muita gente de olho. Quem estiver na frente quando o prazo acabar paga e leva.

> [!analogia] O último pastel da feira
>
> Três fregueses gritam “eu quero!” ao mesmo tempo. O pasteleiro não consulta o caixa, volta, confere e decide. Ele olha, aponta para **um** e o assunto acabou. Quem gritou depois já ouve “foi vendido”. O segredo é haver **uma pessoa só** decidindo, e bem rápido.

```animacao
ultimo-pastel-redis
```

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Disputa | Duas pessoas ouvem “você lidera” pelo mesmo preço | A decisão inteira acontece dentro do Redis |
| Relógio | O lote fecha no meio de um lance, ou fecha duas vezes | Um relógio só, o do Redis, e o prazo se estica no fim |
| Robô | Um programa manda mil lances por segundo | Cinco lances por pessoa a cada segundo |
| Cobrança perdida | O programa que cobra cai no meio | A venda fica numa fila até alguém confirmar |
| Cache que vence | Todos correm ao catálogo lento no mesmo instante | Um busca, e os outros usam a cópia anterior |

## O caminho de um lance

**Do lance ao martelo**

```fluxo
Ana oferece 50 reais: POST /lotes/relogio/lances
O Redis conta quantos lances ela deu neste segundo
O Redis confere prazo, líder e valor mínimo
Aceito: grava o líder, o ranking e o histórico de uma vez
Todas as telas abertas recebem o aviso
O prazo acaba e o martelo bate
A venda entra na fila, e um caixa cobra a Ana
```

## Por que o Redis

Um leilão pede respostas em milésimos de segundo e decisões sem interrupção. O Redis guarda tudo na memória e executa **um comando por vez**. Essa segunda parte é a que mais importa: enquanto ele julga um lance, nenhum outro entra.

Cada peça do leilão usa uma estrutura diferente:

| Peça | Estrutura | Chave |
| --- | --- | --- |
| Estado do lote | Hash | `lote:relogio` |
| Quem ofereceu mais | Sorted set | `lote:relogio:ranking` |
| Histórico de lances | Stream | `lote:relogio:lances` |
| Prazos de todos os lotes | Sorted set | `agenda` |
| Vendas para cobrar | Stream com grupo | `vendas` |
| Lances por segundo | Contador | `limite:ana` |
| Descrição do produto | String com validade | `catalogo:relogio` |
| Avisos na tela | Pub/Sub | canal `ao-vivo` |

## As pastas

```arvore
leilao/
├── package.json
├── redis.conf
├── Dockerfile
├── compose.yaml
├── src/
│   ├── dominio/
│   │   ├── regras.lua  # o que é permitido
│   │   └── leilao.ts  # os nomes das coisas
│   ├── aplicacao/
│   │   ├── portas.ts  # o que o leilão precisa do mundo
│   │   └── casa.ts  # dar lance, ver lote, bater martelo
│   ├── infra/  # Redis, HTTP de fora, cache, telas
│   ├── http/
│   │   └── servidor.ts
│   ├── montar.ts  # encaixa as peças
│   ├── instalar.ts  # põe as funções no Redis
│   ├── site.ts  # liga o site
│   └── caixa.ts  # liga quem cobra
├── testes/
└── carga/  # mede antes e depois
```

Você precisa do Node.js 24 ou mais novo, que executa TypeScript direto, e do **Redis 8.8 ou mais novo**. Usamos o 8.10. Há um só pacote para instalar, o cliente oficial do Redis.

```json package.json
{
  "name": "leilao",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "instalar": "node src/instalar.ts",
    "site": "node src/site.ts",
    "caixa": "node src/caixa.ts",
    "test": "node --test --test-concurrency=1 'testes/*.test.ts'",
    "carga": "node carga/carga.ts"
  },
  "dependencies": { "redis": "^6.4.0" }
}
```

```bash
npm install
docker run -d --name redis-leilao -p 127.0.0.1:6379:6379 redis:8-alpine
```

## E se o meu Redis for mais antigo?

Alguns comandos deste projeto são recentes. Todos têm um caminho anterior:

| Usamos | Desde | Antes se fazia com |
| --- | --- | --- |
| `INCREX` | 8.8 | `INCR` e `EXPIRE` dentro de um script |
| `XNACK` | 8.8 | Esperar o tempo da mensagem parada |
| `XREADGROUP … CLAIM` | 8.4 | `XAUTOCLAIM` numa segunda chamada |
| `DELEX … IFEQ` | 8.4 | Um script que compara e apaga |
| `XACKDEL` | 8.2 | `XACK` seguido de `XDEL` |

> [!atencao] O Redis pode ser o banco principal?
>
> Aqui ele é, enquanto o leilão está aberto. Isso exige cuidado: gravar em disco, não apagar chave por falta de memória e aceitar que a memória limita o tamanho. O lote encerrado deve ir para um banco comum, como o [PostgreSQL](/tecnologias/postgresql). Deixamos essa mudança como desafio no fim.
