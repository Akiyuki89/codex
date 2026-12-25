import type { ConceptMap } from "../types";

/** Redis. */
export const mensageria = {
  "chaves-e-expiracao-no-redis": {
    slug: "chaves-e-expiracao-no-redis",
    title: "Chaves e expiração no Redis",
    domain: "bibliotecas-e-complementos",
    track: "redis",
    aliases: ["SET e GET", "EXPIRE", "Chave-valor"],
    keywords: ["memória", "TTL", "sessão", "NX", "redis-cli", "começar"],
    summary: "O Redis guarda valores na memória, cada um sob uma chave que pode ter prazo de validade.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "SET", detail: "`sessao:42` recebe um valor por 60 s." },
        { title: "GET", detail: "Devolve o valor enquanto ele existir." },
        { title: "Expiração", detail: "Depois do prazo, a chave some sozinha." },
      ],
    },
    visualCaption: "Os dois-pontos no nome são só uma convenção para organizar as chaves.",
    whatItIs: ["Redis é um servidor de dados em memória. O uso mais simples é guardar um texto sob uma chave e lê-lo de volta, em geral em menos de um milissegundo na mesma rede."],
    problem: ["Consultar o banco principal a cada requisição para saber quem está logado é lento e repetitivo. O Redis responde rápido, é compartilhado entre servidores e apaga sozinho o que venceu."],
    howItWorks: [
      "`SET chave valor EX 60` grava com validade de 60 segundos.",
      "`GET` lê e devolve `nil` se a chave não existir.",
      "`SET ... NX` só grava se a chave ainda não existir, em um único passo.",
      "Cada comando é executado por inteiro antes do próximo.",
    ],
    whenToUse: ["Cache, sessões e códigos temporários.", "Contadores e limites de requisições."],
    limitations: ["Os dados precisam caber na memória. Defina `maxmemory` e o que descartar.", "A gravação em disco é configurável, e as últimas escritas podem se perder em uma queda.", "Não substitui um banco relacional para consultas variadas."],
    example: {
      intro: "Crie uma sessão com prazo e remova-a. Digite um comando por vez no `redis-cli`.",
      samples: [{ language: "Redis", code: `SET sessao:42 "ana" EX 60
GET sessao:42
TTL sessao:42
DEL sessao:42
GET sessao:42` }],
      result: "OK\n\"ana\"\n(integer) 60\n(integer) 1\n(nil)",
      explanation: "`TTL` mostra os segundos restantes e pode já exibir 59. O `1` indica que uma chave foi apagada.",
    },
    commonMistake: {
      title: "Listar chaves com `KEYS` em produção",
      description: "`KEYS *` percorre tudo de uma vez e bloqueia os outros clientes. Use `SCAN`, que devolve o resultado em partes.",
      sample: { language: "Redis", code: `SCAN 0 MATCH sessao:* COUNT 100` },
    },
    related: ["estruturas-do-redis", "cache", "idempotencia"],
  },
  "estruturas-do-redis": {
    slug: "estruturas-do-redis",
    title: "Estruturas de dados do Redis",
    domain: "bibliotecas-e-complementos",
    track: "redis",
    aliases: ["Sorted set", "Hash do Redis", "Lista do Redis"],
    keywords: ["ZADD", "HSET", "LPUSH", "conjunto", "placar", "ranking"],
    summary: "Além de textos, o Redis guarda hashes, listas, conjuntos e conjuntos ordenados.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "Hash", items: ["Campos de um objeto", "`HSET`, `HGETALL`"] },
        { title: "Lista", items: ["Itens em ordem de entrada", "`LPUSH`, `RPOP`"] },
        { title: "Conjunto ordenado", items: ["Itens com pontuação", "`ZADD`, `ZRANGE`"] },
      ],
    },
    visualCaption: "Escolher a estrutura certa evita ler tudo para alterar uma parte.",
    whatItIs: ["Cada chave do Redis tem um tipo, e cada tipo tem os próprios comandos. As operações acontecem no servidor, sem que a aplicação precise buscar o valor, alterá-lo e gravá-lo de volta."],
    problem: ["Guardar um placar inteiro como JSON obriga a reescrevê-lo a cada ponto, e duas gravações ao mesmo tempo podem se sobrescrever. Um conjunto ordenado soma os pontos de uma pessoa em um único comando."],
    howItWorks: [
      "O tipo é definido pelo primeiro comando que cria a chave.",
      "Comandos como `ZINCRBY` leem e alteram em um passo só.",
      "O conjunto ordenado mantém os itens sempre em ordem de pontuação.",
      "Usar um comando de outro tipo na chave resulta em erro.",
    ],
    whenToUse: ["Hash: perfis e configurações com vários campos.", "Conjunto: itens sem repetição, como etiquetas.", "Conjunto ordenado: rankings e agendamentos por data."],
    limitations: ["Pedir uma coleção enorme inteira bloqueia o servidor. Leia por partes.", "O prazo de validade vale para a chave toda. Validade por campo existe só para hashes, em versões recentes."],
    example: {
      intro: "Monte um placar, some pontos e veja os dois primeiros.",
      samples: [{ language: "Redis", code: `ZADD placar 120 ana 95 rui 140 bia
ZINCRBY placar 50 rui
ZRANGE placar 0 1 REV WITHSCORES` }],
      result: "(integer) 3\n\"145\"\n1) \"rui\"\n2) \"145\"\n3) \"bia\"\n4) \"140\"",
      explanation: "Rui passou de 95 para 145 e assumiu a liderança. `REV` ordena da maior pontuação para a menor.",
    },
    commonMistake: {
      title: "Ler, alterar e gravar em passos separados",
      description: "Entre o `GET` e o `SET`, outro cliente pode mudar o valor, e a alteração dele se perde. Use o comando que já faz a operação, como `INCR`.",
      sample: { language: "Redis", code: `INCR visitas` },
    },
    related: ["chaves-e-expiracao-no-redis", "arrays-e-objetos", "filas-de-tarefas"],
  },
} satisfies ConceptMap;
