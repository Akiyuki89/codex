import type { ConceptMap } from "../types";

/** Redis, BullMQ, RabbitMQ, WebSocket e gRPC. */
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
  "filas-de-tarefas": {
    slug: "filas-de-tarefas",
    title: "Filas de tarefas",
    domain: "bibliotecas-e-complementos",
    track: "bullmq",
    aliases: ["Queue", "Worker", "Job", "Processamento em segundo plano"],
    keywords: ["Redis", "assíncrono", "e-mail", "concorrência", "começar"],
    summary: "O que é demorado vai para uma fila, e outro processo executa depois da resposta.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "API", detail: "Adiciona a tarefa e responde na hora." },
        { title: "Fila no Redis", detail: "Guarda as tarefas pendentes." },
        { title: "Worker", detail: "Retira uma tarefa e a executa." },
      ],
    },
    visualCaption: "A API e o worker podem rodar em máquinas diferentes.",
    whatItIs: ["Bull e BullMQ são bibliotecas de filas para Node.js que usam o Redis. O BullMQ é o sucessor e recebe as novidades. O Bull está em manutenção, só com correções. Os exemplos daqui usam o BullMQ."],
    problem: ["Enviar um e-mail ou gerar um relatório dentro da requisição deixa a pessoa esperando, e a tarefa se perde se o servidor reiniciar. Na fila, ela fica guardada até alguém concluí-la."],
    howItWorks: [
      "`Queue` adiciona tarefas com um nome e dados em JSON.",
      "`Worker` executa a função para cada tarefa recebida.",
      "`concurrency` define quantas o worker processa ao mesmo tempo.",
      "Ao terminar, a tarefa fica marcada como concluída ou com falha.",
    ],
    whenToUse: ["E-mails, relatórios, imagens e integrações lentas.", "Tarefas agendadas ou repetidas."],
    limitations: ["O Redis precisa usar a política `noeviction`. Outra pode apagar tarefas quando a memória acabar.", "Uma tarefa pode ser executada mais de uma vez. Torne-a idempotente.", "Guarde o id do registro, e não o registro inteiro, que pode mudar até a execução."],
    example: {
      intro: "Instale `bullmq` e `ioredis`, e tenha um Redis em `localhost`.",
      samples: [{ language: "TypeScript", external: true, code: `import { Queue, Worker } from "bullmq";

const connection = { host: "localhost", port: 6379 };

const emails = new Queue("emails", { connection });

const worker = new Worker(
  "emails",
  async (tarefa) => \`enviado para \${tarefa.data.para}\`,
  { connection, concurrency: 5 },
);
worker.on("completed", (tarefa, resultado) => console.log(resultado));
worker.on("failed", (tarefa, erro) => console.error(erro.message));

await emails.add("boas-vindas", { para: "ana@exemplo.com" });
console.log("resposta enviada");` }],
      result: "resposta enviada\nenviado para ana@exemplo.com",
      explanation: "`add` só espera a tarefa ser guardada. O envio acontece depois, no worker, que normalmente roda em outro processo.",
    },
    commonMistake: {
      title: "Encerrar o worker no meio de uma tarefa",
      description: "Em uma publicação, o processo é finalizado, e a tarefa fica presa até ser considerada parada. Chame `worker.close()`, que espera o trabalho em andamento terminar.",
      sample: { language: "TypeScript", code: `process.on("SIGTERM", async () => {
  await worker.close();
  process.exit(0);
});` },
    },
    related: ["novas-tentativas-no-bullmq", "chaves-e-expiracao-no-redis", "arquitetura-orientada-a-eventos"],
  },
  "novas-tentativas-no-bullmq": {
    slug: "novas-tentativas-no-bullmq",
    title: "Novas tentativas no BullMQ",
    domain: "bibliotecas-e-complementos",
    track: "bullmq",
    aliases: ["Retry", "Backoff exponencial", "UnrecoverableError"],
    keywords: ["attempts", "falha", "jobId", "espera", "reprocessar"],
    summary: "Uma tarefa que falha pode ser repetida, com intervalos cada vez maiores.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "1ª tentativa", detail: "Falha. Espera 1 s." },
        { title: "2ª tentativa", detail: "Falha. Espera 2 s." },
        { title: "3ª tentativa", detail: "Conclui ou vai para as falhas." },
      ],
    },
    visualCaption: "O intervalo dobra para dar tempo de o serviço externo se recuperar.",
    whatItIs: ["Uma nova tentativa executa a mesma tarefa depois de um erro. O tempo de espera entre elas é o backoff, que pode ser fixo ou exponencial."],
    problem: ["Falhas de rede costumam ser passageiras. Desistir na primeira perde a tarefa, e repetir sem intervalo piora a situação de um serviço que já está sobrecarregado."],
    howItWorks: [
      "`attempts` define o total de execuções, contando a primeira.",
      "Um erro lançado na função marca a tentativa como falha.",
      "`backoff` calcula a espera. No exponencial, 1 s, 2 s, 4 s e assim por diante.",
      "Esgotadas as tentativas, a tarefa fica na lista de falhas para análise.",
    ],
    whenToUse: ["Chamadas a serviços externos.", "Erros que podem se resolver sozinhos, como tempo esgotado."],
    limitations: ["Repetir não resolve dados inválidos. Lance `UnrecoverableError` para falhar de uma vez.", "Muitas tarefas falhando juntas voltam juntas. O `jitter` espalha os horários."],
    example: {
      intro: "Uma cobrança que falha duas vezes antes de funcionar.",
      samples: [{ language: "TypeScript", external: true, code: `import { Queue, Worker } from "bullmq";

const connection = { host: "localhost", port: 6379 };
const cobrancas = new Queue("cobrancas", { connection });

new Worker(
  "cobrancas",
  async (tarefa) => {
    const tentativa = tarefa.attemptsMade + 1;
    if (tentativa < 3) {
      console.log(\`tentativa \${tentativa}: falhou\`);
      throw new Error("serviço indisponível");
    }
    console.log(\`tentativa \${tentativa}: cobrado\`);
  },
  { connection },
);

await cobrancas.add(
  "cobrar",
  { pedidoId: 42 },
  { jobId: "pedido-42", attempts: 3, backoff: { type: "exponential", delay: 1000 } },
);` }],
      result: "tentativa 1: falhou\ntentativa 2: falhou\ntentativa 3: cobrado",
      explanation: "O `jobId` evita que o mesmo pedido entre duas vezes enquanto a tarefa existir na fila.",
    },
    commonMistake: {
      title: "Repetir uma operação que não é idempotente",
      description: "Se a cobrança foi feita e o erro aconteceu depois, a nova tentativa cobra de novo. Envie uma chave de idempotência ao serviço de pagamento.",
    },
    related: ["filas-de-tarefas", "idempotencia", "circuit-breaker"],
  },
  "exchanges-e-filas": {
    slug: "exchanges-e-filas",
    title: "Exchanges e filas",
    domain: "bibliotecas-e-complementos",
    track: "rabbitmq",
    aliases: ["Exchange", "Routing key", "Binding", "AMQP"],
    keywords: ["broker", "topic", "fanout", "direct", "publicar", "mensagem", "começar"],
    summary: "Quem publica envia à exchange, e as regras de ligação decidem quais filas recebem.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Produtor", detail: "Publica com a chave `pedido.criado`." },
        { title: "Exchange", detail: "Compara a chave com as ligações." },
        { title: "Filas", detail: "Cada uma que combina recebe uma cópia." },
      ],
    },
    visualCaption: "O produtor não conhece as filas. Um novo consumidor não exige mudá-lo.",
    whatItIs: ["RabbitMQ é um broker, um servidor que recebe mensagens e as entrega a quem interessa. Uma exchange distribui as mensagens, uma fila as guarda, e uma ligação (binding) conecta as duas."],
    problem: ["Se o serviço de pedidos chama o de e-mail e o de estoque diretamente, ele depende dos dois estarem no ar. Com o broker, ele publica uma vez, e cada serviço lê no próprio ritmo."],
    howItWorks: [
      "`direct` entrega às filas ligadas com a mesma chave.",
      "`topic` aceita padrões: `*` vale por uma palavra, e `#`, por qualquer quantidade.",
      "`fanout` ignora a chave e entrega a todas as filas ligadas.",
      "Uma mensagem sem fila correspondente é descartada, a menos que você peça o retorno.",
    ],
    whenToUse: ["Avisar vários serviços sobre um acontecimento.", "Distribuir trabalho entre processos escritos em linguagens diferentes."],
    limitations: ["Depois de confirmada, a mensagem sai da fila. Para reler o histórico, use um stream ou outra ferramenta.", "É mais um serviço para operar e monitorar.", "Para tarefas só em Node.js com Redis já disponível, o BullMQ pode ser mais simples."],
    example: {
      intro: "Duas filas recebem eventos de pedido, com interesses diferentes.",
      samples: [{ language: "TypeScript", external: true, code: `import amqp from "amqplib";

const conexao = await amqp.connect("amqp://localhost");
const canal = await conexao.createConfirmChannel();

await canal.assertExchange("pedidos", "topic", { durable: true });
await canal.assertQueue("email", { durable: true });
await canal.assertQueue("estoque", { durable: true });
await canal.bindQueue("email", "pedidos", "pedido.*");
await canal.bindQueue("estoque", "pedidos", "pedido.criado");

canal.publish("pedidos", "pedido.criado", Buffer.from("42"), { persistent: true });
canal.publish("pedidos", "pedido.cancelado", Buffer.from("42"), { persistent: true });
await canal.waitForConfirms();

for (const fila of ["email", "estoque"]) {
  const { messageCount } = await canal.checkQueue(fila);
  console.log(fila, messageCount);
}
await conexao.close();` }],
      result: "email 2\nestoque 1",
      explanation: "O e-mail quer todos os eventos de pedido. O estoque só quer os criados. `waitForConfirms` espera o broker confirmar que recebeu as mensagens.",
    },
    commonMistake: {
      title: "Achar que fila durável guarda qualquer mensagem",
      description: "`durable` preserva a fila quando o servidor reinicia, mas não as mensagens comuns. Publique também com `persistent: true`.",
    },
    related: ["confirmacao-de-mensagens", "arquitetura-orientada-a-eventos", "filas-de-tarefas"],
  },
  "confirmacao-de-mensagens": {
    slug: "confirmacao-de-mensagens",
    title: "Confirmação de mensagens",
    domain: "bibliotecas-e-complementos",
    track: "rabbitmq",
    aliases: ["Ack", "Nack", "Prefetch", "Dead letter queue", "DLQ"],
    keywords: ["entrega", "quorum", "reprocessar", "consumidor", "falha"],
    summary: "O consumidor avisa quando terminou. Sem o aviso, a mensagem é entregue de novo.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Entrega", detail: "A mensagem fica reservada ao consumidor." },
        { title: "Processamento", detail: "O consumidor faz o trabalho." },
        { title: "Ack ou nack", detail: "Remove da fila ou manda para as falhas." },
      ],
    },
    visualCaption: "Se o consumidor cair antes do ack, o broker entrega a mensagem a outro.",
    whatItIs: ["Um ack é a confirmação de que a mensagem foi processada e pode ser apagada. Um nack informa uma falha. A fila de mensagens mortas (dead letter queue) guarda as que foram rejeitadas."],
    problem: ["Se o broker apagasse a mensagem ao entregá-la, uma queda no meio do trabalho a perderia. A confirmação muda o momento da remoção para depois do processamento."],
    howItWorks: [
      "`prefetch(10)` limita a dez as mensagens entregues e ainda não confirmadas.",
      "`ack` depois do trabalho concluído remove a mensagem.",
      "`nack` sem devolução à fila envia a mensagem para a exchange de falhas, se houver uma configurada.",
      "Se a conexão cai, as mensagens não confirmadas voltam para a fila.",
    ],
    whenToUse: ["Confirmação manual sempre que perder a mensagem for um problema.", "Filas do tipo quorum para dados importantes: elas são copiadas entre os servidores."],
    limitations: ["A entrega é de “ao menos uma vez”. O consumidor precisa tolerar repetições.", "Com várias mensagens em paralelo, a ordem de conclusão pode mudar.", "Uma mensagem que sempre falha pode ficar em um ciclo. Limite as entregas."],
    example: {
      intro: "Processe os pedidos e separe os que falharem.",
      samples: [{ language: "TypeScript", external: true, code: `import amqp from "amqplib";

const conexao = await amqp.connect("amqp://localhost");
const canal = await conexao.createChannel();

await canal.assertExchange("falhas", "fanout", { durable: true });
await canal.assertQueue("pedidos-com-falha", { durable: true });
await canal.bindQueue("pedidos-com-falha", "falhas", "");
await canal.assertQueue("pagamentos", {
  durable: true,
  arguments: { "x-queue-type": "quorum", "x-dead-letter-exchange": "falhas" },
});

await canal.prefetch(10);
await canal.consume("pagamentos", (mensagem) => {
  if (!mensagem) return;
  try {
    const { pedidoId } = JSON.parse(mensagem.content.toString());
    console.log("pago", pedidoId);
    canal.ack(mensagem);
  } catch {
    console.log("rejeitada");
    canal.nack(mensagem, false, false); // não devolve à fila
  }
});

canal.sendToQueue("pagamentos", Buffer.from('{"pedidoId":42}'), { persistent: true });
canal.sendToQueue("pagamentos", Buffer.from("inválida"), { persistent: true });` }],
      result: "pago 42\nrejeitada",
      explanation: "A mensagem inválida vai para `pedidos-com-falha`, onde alguém pode examiná-la, e não bloqueia as seguintes.",
    },
    commonMistake: {
      title: "Devolver à fila uma mensagem com defeito",
      description: "Com `nack(mensagem, false, true)`, ela volta na hora e falha de novo, sem parar. Devolva só em erros passageiros e com um limite de entregas.",
    },
    related: ["exchanges-e-filas", "idempotencia", "novas-tentativas-no-bullmq"],
  },
  "conexao-websocket": {
    slug: "conexao-websocket",
    title: "Conexão WebSocket",
    domain: "bibliotecas-e-complementos",
    track: "websocket",
    aliases: ["Handshake", "Comunicação em tempo real", "wss"],
    keywords: ["bidirecional", "tempo real", "chat", "polling", "upgrade", "ws", "começar"],
    summary: "Uma conexão que fica aberta e permite aos dois lados enviar mensagens a qualquer momento.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "HTTP", items: ["O cliente pergunta, o servidor responde", "Uma resposta por requisição"] },
        { title: "WebSocket", items: ["Os dois enviam quando quiserem", "Uma conexão para muitas mensagens"] },
      ],
    },
    visualCaption: "A conexão começa como HTTP e muda de protocolo se o servidor aceitar.",
    whatItIs: ["WebSocket é um protocolo de comunicação nos dois sentidos sobre uma única conexão. O endereço começa com `ws://` ou, com criptografia, `wss://`."],
    problem: ["Em um chat por HTTP, o cliente precisaria perguntar a todo instante se há novidade. Com a conexão aberta, o servidor avisa assim que algo acontece."],
    howItWorks: [
      "O cliente faz uma requisição HTTP com `Upgrade: websocket`.",
      "O servidor responde `101 Switching Protocols`.",
      "A partir daí, os dois lados trocam mensagens de texto ou binárias.",
      "Qualquer lado pode encerrar, e o outro recebe o evento `close`.",
    ],
    whenToUse: ["Chats, jogos, edição em conjunto e painéis ao vivo.", "Se só o servidor envia dados, avalie Server-Sent Events, que é mais simples."],
    limitations: ["O protocolo não reconecta sozinho nem reenvia o que se perdeu.", "Cada conexão ocupa memória no servidor, e com vários servidores é preciso repassar as mensagens entre eles.", "Proxies podem encerrar conexões paradas. Envie sinais periódicos."],
    example: {
      intro: "Um servidor com o pacote `ws` e um cliente com a API padrão, no mesmo arquivo. Requer Node.js 22 ou mais recente.",
      samples: [{ language: "TypeScript", external: true, code: `import { WebSocketServer } from "ws";

const servidor = new WebSocketServer({ port: 8080 });
servidor.on("connection", (conexao) => {
  conexao.send("bem-vindo");
  conexao.on("message", (dados) => conexao.send(\`eco: \${dados}\`));
});

const cliente = new WebSocket("ws://localhost:8080");
cliente.addEventListener("open", () => cliente.send("olá"));
cliente.addEventListener("message", (evento) => {
  console.log(evento.data);
  if (evento.data === "eco: olá") {
    cliente.close();
    servidor.close();
  }
});` }],
      result: "bem-vindo\neco: olá",
      explanation: "A primeira mensagem partiu do servidor sem que o cliente pedisse. O código do cliente é o mesmo no navegador.",
    },
    commonMistake: {
      title: "Não conferir quem está conectando",
      description: "O navegador permite abrir a conexão a partir de qualquer site e envia os cookies junto. Verifique o cabeçalho `Origin` e a autenticação antes de aceitar.",
    },
    related: ["http", "salas-no-socket-io", "arquitetura-orientada-a-eventos"],
  },
  "salas-no-socket-io": {
    slug: "salas-no-socket-io",
    title: "Salas no Socket.IO",
    domain: "bibliotecas-e-complementos",
    track: "websocket",
    aliases: ["Rooms", "Broadcast"],
    keywords: ["emit", "evento", "reconexão", "adapter", "namespace", "chat"],
    summary: "O Socket.IO acrescenta eventos com nome, reconexão e grupos de conexões chamados salas.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Entrar", detail: "`socket.join(\"pedido-42\")`" },
        { title: "Emitir", detail: "`io.to(\"pedido-42\").emit(...)`" },
        { title: "Receber", detail: "Só quem está na sala é avisado." },
      ],
    },
    visualCaption: "As salas existem só no servidor. O cliente não sabe em quais está.",
    whatItIs: ["Socket.IO é uma biblioteca de tempo real com partes para servidor e cliente. Ela costuma usar WebSocket, mas tem um protocolo próprio. Uma sala é um nome que agrupa conexões."],
    problem: ["Com WebSocket puro, você mesmo precisa cuidar de reconexão, formato das mensagens e listas de quem deve receber cada aviso. A biblioteca traz isso pronto."],
    howItWorks: [
      "`emit` envia um evento com nome e dados, e `on` o recebe do outro lado.",
      "`socket.join` coloca a conexão em uma sala.",
      "`io.to(sala).emit` envia a todos na sala.",
      "O cliente reconecta sozinho e volta sem sala nenhuma. Entre de novo no evento de conexão.",
    ],
    whenToUse: ["Avisos para quem acompanha um pedido, documento ou partida.", "Aplicações que precisam funcionar em redes que bloqueiam WebSocket."],
    limitations: ["Um cliente WebSocket comum não se conecta a um servidor Socket.IO, nem o contrário.", "Por padrão, a entrega é de “no máximo uma vez”: o que foi enviado durante uma queda se perde.", "Com vários servidores, é preciso um adaptador, como o do Redis."],
    example: {
      intro: "O servidor avisa só quem acompanha o pedido.",
      samples: [{ language: "TypeScript", external: true, code: `import { Server } from "socket.io";

const io = new Server(3000);

io.on("connection", (socket) => {
  socket.on("acompanhar", (pedidoId: number, confirmar: () => void) => {
    socket.join(\`pedido-\${pedidoId}\`);
    confirmar();
  });
});

export function avisarEnvio(pedidoId: number) {
  io.to(\`pedido-\${pedidoId}\`).emit("status", { pedidoId, status: "enviado" });
}

// No cliente:
// const socket = io("http://localhost:3000");
// socket.on("connect", () => socket.emit("acompanhar", 42, () => {}));
// socket.on("status", (aviso) => console.log(aviso));` }],
      result: "Depois de avisarEnvio(42), quem acompanha o pedido 42 recebe\n{ pedidoId: 42, status: 'enviado' }. Os demais não recebem nada.",
      explanation: "O `confirmar` avisa o cliente de que ele já está na sala. O pedido para entrar fica em `connect`, que também dispara depois de uma reconexão.",
    },
    commonMistake: {
      title: "Deixar o cliente entrar em qualquer sala",
      description: "O número do pedido vem de fora e pode ser trocado. Antes de `join`, verifique se a pessoa autenticada tem acesso àquele pedido.",
    },
    related: ["conexao-websocket", "estruturas-do-redis", "idempotencia"],
  },
  "protocol-buffers": {
    slug: "protocol-buffers",
    title: "Protocol Buffers",
    domain: "bibliotecas-e-complementos",
    track: "grpc",
    aliases: ["Protobuf", "Arquivo .proto", "proto3"],
    keywords: ["contrato", "mensagem", "campo", "binário", "serialização", "começar"],
    summary: "Um contrato que define mensagens e serviços e gera código para várias linguagens.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "loja.proto", detail: "Descreve mensagens e serviços." },
        { title: "Gerador", detail: "Cria código para cada linguagem." },
        { title: "Cliente e servidor", detail: "Falam o mesmo formato binário." },
      ],
    },
    visualCaption: "Um cliente em TypeScript e um servidor em Go podem usar o mesmo contrato.",
    whatItIs: ["Protocol Buffers é o formato que o gRPC usa por padrão para descrever e transmitir dados. Cada campo tem um tipo, um nome e um número. Na mensagem transmitida vai o número, e não o nome."],
    problem: ["Em uma API com JSON, o formato costuma viver só na documentação, que se desatualiza. Com o arquivo `.proto`, o contrato é verificado pelo compilador, e as mensagens ficam menores."],
    howItWorks: [
      "`message` define um conjunto de campos.",
      "O número identifica o campo e não pode mudar depois de publicado.",
      "`repeated` indica uma lista, e `optional` permite saber se o campo foi enviado.",
      "Campos desconhecidos são ignorados, o que permite evoluir o contrato aos poucos.",
    ],
    whenToUse: ["Contratos entre serviços internos.", "Dados trocados em grande volume entre linguagens diferentes."],
    limitations: ["O formato binário não é legível sem o contrato.", "Um campo comum ausente chega com o valor padrão, como 0 ou texto vazio."],
    example: {
      intro: "O contrato de um serviço que busca produtos.",
      samples: [{ language: "Protobuf", code: `syntax = "proto3";

package loja;

service Catalogo {
  rpc Buscar (BuscarRequest) returns (Produto);
}

message BuscarRequest {
  int32 id = 1;
}

message Produto {
  int32 id = 1;
  string nome = 2;
  repeated string cores = 3;
}` }],
      result: "O produto { id: 1, nome: \"Caderno\", cores: [\"azul\"] } ocupa 17 bytes.\nEm JSON sem espaços, ocupa 42 bytes.",
      explanation: "Os nomes dos campos não são transmitidos. A diferença varia com os dados: textos longos ocupam quase o mesmo nos dois formatos.",
    },
    commonMistake: {
      title: "Reaproveitar o número de um campo removido",
      description: "Um cliente antigo ainda envia o número com o significado anterior, e o dado é lido errado. Reserve o número e o nome.",
      sample: { language: "Protobuf", code: `message Produto {
  reserved 3;
  reserved "cores";
  int32 id = 1;
  string nome = 2;
  int32 estoque = 4;
}` },
    },
    related: ["chamadas-grpc", "tipos-basicos", "http"],
  },
  "chamadas-grpc": {
    slug: "chamadas-grpc",
    title: "Chamadas gRPC",
    domain: "bibliotecas-e-complementos",
    track: "grpc",
    aliases: ["RPC", "Chamada unária", "Streaming gRPC", "Deadline"],
    keywords: ["HTTP/2", "stub", "status", "NOT_FOUND", "microsserviços", "grpc-js"],
    summary: "Chamar um método em outro serviço como se fosse uma função local, com um contrato definido.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "Unária", items: ["Um pedido, uma resposta"] },
        { title: "Streaming de um lado", items: ["Várias respostas ou vários pedidos"] },
        { title: "Bidirecional", items: ["Os dois lados enviam várias mensagens"] },
      ],
    },
    visualCaption: "A palavra stream no contrato define o tipo da chamada.",
    whatItIs: ["gRPC é um framework de chamadas remotas que usa HTTP/2 e, por padrão, Protocol Buffers. O cliente chama um método, e a biblioteca cuida de serializar, enviar e receber."],
    problem: ["Entre serviços internos, montar endereços, ler JSON e interpretar códigos em cada cliente é repetitivo. O contrato gera essa camada e padroniza erros e prazos."],
    howItWorks: [
      "O servidor implementa os métodos descritos no `.proto`.",
      "O cliente cria uma conexão e chama o método pelo nome.",
      "Erros chegam com um código próprio, como `NOT_FOUND`.",
      "O deadline define até quando o cliente aceita esperar.",
    ],
    whenToUse: ["Comunicação entre microsserviços.", "Streaming de dados entre servidores."],
    limitations: ["Navegadores precisam do gRPC-Web, em geral com um proxy no meio.", "Testar à mão exige ferramentas próprias, como `grpcurl`.", "Para uma API pública, HTTP com JSON é mais fácil de adotar."],
    example: {
      intro: "Servidor e cliente do contrato `loja.proto`, do artigo sobre Protocol Buffers.",
      samples: [{ language: "TypeScript", external: true, code: `import * as grpc from "@grpc/grpc-js";
import { loadSync } from "@grpc/proto-loader";

const { loja } = grpc.loadPackageDefinition(loadSync("loja.proto")) as any;

const servidor = new grpc.Server();
servidor.addService(loja.Catalogo.service, {
  Buscar(chamada: any, responder: any) {
    if (chamada.request.id !== 1) {
      return responder({ code: grpc.status.NOT_FOUND, details: "produto não encontrado" });
    }
    responder(null, { id: 1, nome: "Caderno", cores: ["azul"] });
  },
});

servidor.bindAsync("localhost:50051", grpc.ServerCredentials.createInsecure(), () => {
  const cliente = new loja.Catalogo("localhost:50051", grpc.credentials.createInsecure());
  const prazo = () => ({ deadline: Date.now() + 1000 });

  cliente.Buscar({ id: 1 }, prazo(), (erro: any, produto: any) => {
    console.log(produto.nome);
    cliente.Buscar({ id: 9 }, prazo(), (erro: any) => {
      console.log(erro.code, erro.details);
      cliente.close();
      servidor.forceShutdown();
    });
  });
});` }],
      result: "Caderno\n5 produto não encontrado",
      explanation: "O código 5 corresponde a `NOT_FOUND`. O exemplo usa `any` para ficar curto. Em um projeto, gere os tipos a partir do contrato e use credenciais TLS.",
    },
    commonMistake: {
      title: "Chamar sem prazo",
      description: "Por padrão, o cliente pode esperar para sempre. Se um serviço trava, os que dependem dele acumulam chamadas e travam também. Defina um deadline em toda chamada.",
    },
    related: ["protocol-buffers", "monolito-e-microsservicos", "circuit-breaker"],
  },
} satisfies ConceptMap;
