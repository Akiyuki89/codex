import type { Concept } from "../types";

export const http: Concept = {
  slug: "http",
  title: "HTTP",
  domain: "back-end",
  aliases: ["HyperText Transfer Protocol", "HTTPS", "Protocolo HTTP"],
  keywords: ["redes", "internet", "requisição", "resposta", "método", "status", "cabeçalho", "GET", "POST", "REST", "web", "API"],
  summary: "Protocolo de requisição e resposta que navegadores, aplicativos e servidores usam para trocar recursos.",
  visual: "http",
  visualCaption: "O cliente sempre inicia a conversa. Cada requisição recebe uma resposta com um código de status.",
  whatItIs: [
    "HTTP é um protocolo da camada de aplicação. O cliente envia uma requisição com método, caminho e cabeçalhos. O servidor devolve uma resposta com status, cabeçalhos e, em geral, um corpo.",
    "HTTPS é o mesmo protocolo sobre uma conexão cifrada com TLS.",
  ],
  problem: [
    "Programas escritos em linguagens diferentes, por equipes que não se conhecem, precisam se entender. O HTTP padroniza como pedir um recurso, informar o formato e comunicar sucesso ou erro.",
  ],
  howItWorks: [
    "O cliente descobre o endereço IP do servidor e abre uma conexão.",
    "Envia o método, que indica a intenção: `GET` lê, `POST` envia dados para processamento, `PUT` substitui, `DELETE` remove.",
    "O servidor processa e responde com um status: 2xx para sucesso, 3xx para redirecionamento, 4xx para erro do cliente e 5xx para erro do servidor.",
    "O protocolo não guarda estado entre requisições. Informações como a sessão precisam ser enviadas em cada uma, por exemplo, em cookies.",
  ],
  whenToUse: [
    "Páginas web e APIs consumidas por clientes variados.",
    "Comunicação em que o cliente pede e espera uma resposta.",
    "Conteúdo que se beneficia de cache em navegadores e CDNs.",
  ],
  limitations: [
    "O servidor não inicia a conversa. Para atualizações contínuas, considere Server-Sent Events ou WebSocket.",
    "Cada requisição paga o tempo de ida e volta na rede.",
    "HTTP sem TLS pode ser lido e alterado no caminho. Use HTTPS.",
  ],
  example: {
    intro: "Uma requisição para consultar um livro em uma API, na forma textual do HTTP/1.1.",
    samples: [
      {
        language: "HTTP",
        code: `GET /livros/42 HTTP/1.1
Host: api.exemplo.com
Accept: application/json`,
      },
    ],
    result: `HTTP/1.1 200 OK
Content-Type: application/json

{"id":42,"titulo":"Dom Casmurro"}`,
    explanation:
      "O status 200 informa que o recurso foi encontrado, e o cabeçalho `Content-Type` diz como interpretar o corpo. Se o livro não existisse, a resposta adequada seria `404 Not Found`.",
  },
  commonMistake: {
    title: "Responder 200 para tudo",
    description:
      "Devolver status 200 com uma mensagem de erro no corpo engana clientes, caches e ferramentas de monitoramento. Use o código que descreve o resultado.",
    sample: {
      language: "HTTP",
      code: `HTTP/1.1 200 OK
Content-Type: application/json

{"erro":"Livro não encontrado"}`,
    },
  },
  related: ["api-gateway", "idempotencia", "conteineres"],
};

export const conteineres: Concept = {
  slug: "conteineres",
  title: "Contêineres",
  domain: "infraestrutura-devops",
  track: "docker",
  aliases: ["Container", "Containers", "Contêiner", "Docker"],
  keywords: ["imagem", "Dockerfile", "kernel", "isolamento", "deploy", "Kubernetes", "máquina virtual"],
  summary: "Processos isolados que levam consigo os arquivos e as dependências de que precisam para rodar.",
  visual: "conteineres",
  visualCaption:
    "Cada contêiner tem seus arquivos e dependências. Todos compartilham o kernel do sistema hospedeiro.",
  whatItIs: [
    "Um contêiner é um processo, ou grupo de processos, isolado do restante do sistema. Ele é criado a partir de uma imagem, um pacote imutável com a aplicação, as bibliotecas e a configuração padrão.",
    "Diferente de uma máquina virtual, ele não traz um kernel próprio: usa o do hospedeiro. Por isso costuma iniciar mais rápido e ocupar menos espaço.",
  ],
  problem: [
    "“Na minha máquina funciona” quase sempre indica diferença de ambiente: outra versão da linguagem, uma biblioteca ausente. A imagem leva o ambiente junto com a aplicação e reduz essas diferenças entre desenvolvimento e produção.",
  ],
  howItWorks: [
    "Um `Dockerfile` descreve, passo a passo, como montar a imagem.",
    "Os passos que alteram arquivos criam camadas, reaproveitadas em cache nas construções seguintes.",
    "Ao iniciar, o contêiner recebe uma camada gravável sobre a imagem, que é só de leitura.",
    "No Linux, o kernel usa namespaces para isolar a visão do sistema e cgroups para limitar CPU e memória.",
  ],
  whenToUse: [
    "Publicar a mesma versão em ambientes diferentes.",
    "Executar na mesma máquina serviços com dependências incompatíveis.",
    "Criar ambientes de teste descartáveis e reproduzíveis.",
  ],
  limitations: [
    "O isolamento é menor que o de uma máquina virtual, já que o kernel é compartilhado.",
    "Dados gravados no contêiner somem quando ele é removido. Use volumes ou um serviço externo.",
    "A imagem depende da arquitetura do processador e do sistema. Uma imagem amd64 não roda nativamente em arm64.",
    "Muitos contêineres em várias máquinas exigem orquestração, com o custo de operá-la.",
  ],
  example: {
    intro: "Empacote um script que imprime uma mensagem. Com os comandos `docker build -t ola .` e `docker run --rm ola`, a imagem é criada e executada.",
    samples: [
      {
        language: "Dockerfile",
        code: `FROM node:24-alpine
WORKDIR /app
RUN echo 'console.log("Olá do contêiner")' > ola.js
USER node
CMD ["node", "ola.js"]`,
      },
    ],
    result: "Olá do contêiner",
    explanation:
      "A máquina que executa a imagem não precisa ter Node.js instalado, só um ambiente compatível de contêineres. A opção `--rm` remove o contêiner ao final.",
  },
  commonMistake: {
    title: "Copiar o código antes de instalar as dependências",
    description:
      "Quando um passo muda, o cache dos seguintes é invalidado. Se todo o código é copiado antes, qualquer alteração força uma nova instalação. Copie primeiro só os arquivos de dependências.",
    sample: {
      language: "Dockerfile",
      code: `# Lento: qualquer mudança no código refaz o npm ci
COPY . .
RUN npm ci

# Melhor: npm ci só roda de novo se as dependências mudarem
COPY package*.json ./
RUN npm ci
COPY . .`,
    },
  },
  related: ["api-gateway", "http", "arquitetura-orientada-a-eventos"],
};

export const indices: Concept = {
  slug: "indices",
  title: "Índices",
  domain: "banco-de-dados",
  track: "sql",
  aliases: ["Índice", "Index", "Índice de banco de dados", "Indexação"],
  keywords: ["SQL", "consulta", "B-tree", "CREATE INDEX", "varredura", "desempenho", "tabela"],
  summary: "Estruturas auxiliares que localizam linhas de uma tabela sem percorrê-la por inteiro.",
  visual: "indice",
  visualCaption:
    "O índice mantém os e-mails em ordem e aponta para as linhas. A tabela pode continuar em qualquer ordem.",
  whatItIs: [
    "Um índice é uma cópia organizada de uma ou mais colunas, com referências para as linhas correspondentes. Funciona como o índice remissivo de um livro: você localiza o termo e vai direto à página.",
    "O tipo mais comum usa uma árvore B ou variação dela, mantida em ordem e balanceada.",
  ],
  problem: [
    "Sem índice, procurar um cliente pelo e-mail exige examinar a tabela inteira. O custo cresce junto com a quantidade de linhas. Com um índice adequado, o banco percorre poucos níveis da árvore.",
  ],
  howItWorks: [
    "Ao criar o índice, o banco lê a coluna e monta a árvore ordenada.",
    "Em uma consulta, o otimizador compara o custo de usar o índice com o de ler a tabela.",
    "Se o índice compensar, o banco desce pela árvore até o valor e segue a referência até a linha.",
    "A cada `INSERT`, `DELETE` ou alteração da coluna, o índice também é atualizado.",
  ],
  whenToUse: [
    "A coluna aparece com frequência em `WHERE`, `JOIN` ou `ORDER BY`.",
    "O filtro seleciona uma parte pequena das linhas.",
    "É preciso garantir unicidade, como em e-mail ou CPF.",
  ],
  limitations: [
    "Cada índice ocupa espaço e deixa as escritas mais lentas.",
    "Em tabelas pequenas, ou quando a consulta devolve grande parte das linhas, ler a tabela pode ser melhor.",
    "Em um índice composto por (a, b), a ordem importa. Uma busca só por b, em geral, não o aproveita bem.",
  ],
  example: {
    intro: "Crie uma tabela, indexe o e-mail e faça a consulta que se beneficia do índice.",
    samples: [
      {
        language: "SQL",
        code: `CREATE TABLE clientes (
  id    INTEGER PRIMARY KEY,
  nome  VARCHAR(80)  NOT NULL,
  email VARCHAR(120) NOT NULL
);

INSERT INTO clientes (id, nome, email) VALUES
  (1, 'Rui',  'rui@exemplo.com'),
  (2, 'Ana',  'ana@exemplo.com'),
  (3, 'Bia',  'bia@exemplo.com');

CREATE UNIQUE INDEX idx_clientes_email ON clientes (email);

SELECT id, nome
FROM clientes
WHERE email = 'bia@exemplo.com';`,
      },
    ],
    result: "id | nome\n3  | Bia",
    explanation:
      "O resultado seria o mesmo sem o índice. O que muda é o caminho até ele. Para saber se o banco o usou, consulte o plano com `EXPLAIN`. Com só três linhas, é normal que ele prefira ler a tabela.",
  },
  commonMistake: {
    title: "Aplicar uma função à coluna indexada",
    description:
      "O índice guarda os valores originais de `email`, não o resultado de `LOWER(email)`. Por isso, em geral, ele não serve para esse filtro. Normalize o valor ao gravar ou crie um índice sobre a expressão, se o banco oferecer.",
    sample: {
      language: "SQL",
      code: `-- Não aproveita um índice comum em email
SELECT id FROM clientes WHERE LOWER(email) = 'bia@exemplo.com';

-- Índice sobre a expressão (PostgreSQL e SQLite)
CREATE INDEX idx_email_minusculo ON clientes (LOWER(email));`,
    },
  },
  related: ["arvores-binarias-de-busca", "busca-binaria", "complexidade-big-o"],
};
