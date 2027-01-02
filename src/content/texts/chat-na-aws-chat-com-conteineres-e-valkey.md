> [!definicao]
>
> Na versão com **contêineres**, o seu programa segura as ligações. Como há mais de uma cópia dele, o **Valkey** leva cada fala a todas as cópias, e cada uma entrega aos seus.

> [!analogia] As caixas de som da feira
>
> A feira tem dois galpões. O locutor de um não é ouvido no outro. Em vez de correr entre os dois, ligam-se as **caixas de som no mesmo fio**: falou em qualquer microfone, sai nas duas. O fio não grava nada. Quem chegou depois do anúncio pergunta no balcão, onde há um registro.

```animacao
caixas-no-mesmo-fio-aws
```

## O servidor

```js servidor.js, a sala
const salas = new Map(); // sala → pessoas ligadas NESTA tarefa

async function entrar(sala, pessoa) {
  if (!salas.has(sala)) {
    salas.set(sala, new Set());
    await escutar.subscribe(`sala:${sala}`, (texto) => {
      for (const p of salas.get(sala) ?? []) {
        if (p.bufferedAmount > 1_000_000) p.terminate(); // não está lendo: soltar antes que encha a memória
        else p.send(texto);
      }
    });
  }
  salas.get(sala).add(pessoa);
}

async function sair(sala, pessoa) {
  const gente = salas.get(sala);
  gente?.delete(pessoa);
  if (gente?.size === 0) { salas.delete(sala); await escutar.unsubscribe(`sala:${sala}`); }
}
```

Cada tarefa só escuta no Valkey as salas que têm alguém **nela**. A primeira pessoa a entrar liga a escuta; a última a sair desliga.

O `bufferedAmount` protege a memória. Um celular em um elevador não lê, e as mensagens dele se acumulam no servidor. Passou de 1 MB, a ligação é solta. Ele volta e pede o que perdeu.

```js servidor.js, a pessoa
const http = createServer((req, res) => res.writeHead(req.url === "/saude" ? 200 : 404).end());
const ws = new WebSocketServer({ server: http, maxPayload: 4096 });

ws.on("connection", (pessoa, req) => {
  const sala = new URL(req.url, "http://x").searchParams.get("sala");
  if (!/^[\w-]{1,40}$/.test(sala ?? "")) return pessoa.close(1008, "sala inválida");
  pessoa.viva = true;
  pessoa.on("pong", () => (pessoa.viva = true));
  pessoa.on("message", (texto) => publicar.publish(`sala:${sala}`, texto.toString()));
  pessoa.on("close", () => sair(sala, pessoa));
  entrar(sala, pessoa).then(() => pessoa.send('{"tipo":"entrou"}'));
});

// o recado que passou enquanto o fio estava cortado não volta: cada aparelho confere o histórico
escutar.on("ready", () => { for (const p of ws.clients) p.send('{"tipo":"confira"}'); });

// o balanceador corta quem fica quieto: um toque a cada 30 segundos mantém a linha e descobre quem sumiu
const toque = setInterval(() => {
  for (const p of ws.clients) { if (!p.viva) { p.terminate(); continue; } p.viva = false; p.ping(); }
}, 30_000);
```

O toque de 30 segundos tem dois serviços: manter a linha viva no balanceador, que corta quem fica 60 segundos calado, e descobrir quem sumiu sem avisar.

Este trecho mostra só a entrega. Antes de publicar no Valkey, a fala passa pelo mesmo `falar` que [grava no DynamoDB](/conceitos/chat-na-aws-guardar-conversas-no-dynamodb), e a entrada confere o mesmo ingresso.

## O teste com mil pessoas

Duas cópias do servidor, um Valkey, mil WebSockets divididos ao meio, todos na mesma sala. Vinte pessoas falam.

```text saída
pessoas: 1000 em 2 tarefas
mensagens: 20, entregas: 20.000 de 20.000
metade chegou em até 4 ms, 95% em até 9 ms
```

Nenhuma fala se perdeu entre as cópias. Os tempos são de tudo na mesma máquina; com a internet no meio, some o atraso da rede de cada pessoa.

## Na AWS

```hcl infra-ecs/chat.tf
resource "aws_lb_target_group" "chat" {
  name                 = "quitanda-chat"
  vpc_id               = var.rede
  port                 = 8080
  protocol             = "HTTP"
  target_type          = "ip"
  deregistration_delay = 60

  # gente fica horas ligada: manda o recém-chegado para quem tem menos ligações
  load_balancing_algorithm_type = "least_outstanding_requests"

  health_check {
    path     = "/saude"
    interval = 10
  }
}

resource "aws_ecs_task_definition" "chat" {
  family                   = "quitanda-chat"
  requires_compatibilities = ["FARGATE"]
  network_mode             = "awsvpc"
  cpu                      = 512
  memory                   = 1024
  execution_role_arn       = var.papel_execucao
  task_role_arn            = var.papel_tarefa

  runtime_platform {
    cpu_architecture        = "ARM64"
    operating_system_family = "LINUX"
  }

  container_definitions = jsonencode([{
    name         = "chat"
    image        = var.imagem
    essential    = true
    stopTimeout  = 30 # o programa usa 22 para soltar todo mundo aos poucos
    portMappings = [{ containerPort = 8080 }]
    ulimits      = [{ name = "nofile", softLimit = 65535, hardLimit = 65535 }] # cada pessoa ligada é um arquivo aberto
    environment  = [{ name = "CACHE_URL", value = "rediss://${aws_elasticache_replication_group.chat.primary_endpoint_address}:6379" }]
    logConfiguration = {
      logDriver = "awslogs"
      options   = { awslogs-group = aws_cloudwatch_log_group.chat.name, awslogs-region = "sa-east-1", awslogs-stream-prefix = "chat" }
    }
  }])
}

resource "aws_appautoscaling_policy" "memoria" {
  name               = "memoria"
  policy_type        = "TargetTrackingScaling"
  service_namespace  = aws_appautoscaling_target.chat.service_namespace
  resource_id        = aws_appautoscaling_target.chat.resource_id
  scalable_dimension = aws_appautoscaling_target.chat.scalable_dimension

  target_tracking_scaling_policy_configuration {
    target_value       = 60
    scale_in_cooldown  = 900 # encolher derruba ligações: sem pressa
    scale_out_cooldown = 60
    predefined_metric_specification { predefined_metric_type = "ECSServiceAverageMemoryUtilization" }
  }
}
```

O balanceador de aplicação entende WebSocket sem configuração extra. Três escolhas são próprias de quem tem ligação longa:

1. **Menos pedidos em andamento** no lugar do rodízio. Depois de criar uma tarefa, o rodízio dá metade dos novos à antiga, que já está cheia.
2. **`nofile` em 65.535**. Cada pessoa é um arquivo aberto, e o limite comum é bem menor.
3. **Escalar pela memória**. Gente ligada e calada gasta memória, e quase nada de CPU.

## Publicar sem susto

Trocar a versão derruba as ligações da tarefa antiga. Mil pessoas caindo juntas voltam juntas e derrubam a que sobrou.

```js servidor.js, o desligamento
process.on("SIGTERM", () => {
  clearInterval(toque);
  http.close();
  const todos = [...ws.clients]; // solta aos poucos: mil pessoas religando no mesmo segundo derrubam quem sobrou
  todos.forEach((p, i) => setTimeout(() => p.close(1012, "reiniciando"), (i * 20_000) / todos.length));
  setTimeout(() => process.exit(0), 22_000);
});
```

O programa para de aceitar gente nova e solta os ligados ao longo de 20 segundos, com o código 1012 ("reiniciando"). Fica abaixo do `stopTimeout` de 30, quando o ECS encerra à força.

## Se o Valkey cair

As ligações continuam de pé, e as falas param de atravessar entre tarefas. Com dois nós em zonas diferentes, a troca é automática, e o que foi publicado durante ela **se perde**: o Pub/Sub não guarda nada.

O DynamoDB guarda. Por isso, quando a conexão com o Valkey volta, o servidor manda cada aparelho conferir o histórico:

```js servidor.js, o aviso
// o recado que passou enquanto o fio estava cortado não volta: cada aparelho confere o histórico
escutar.on("ready", () => { for (const p of ws.clients) p.send('{"tipo":"confira"}'); });
```

```text Teste: cortar a ligação com o Valkey no meio da conversa
aparelho avisado para conferir o histórico: sim
conversa voltou sozinha:                    sim
```

> [!atencao] Sessão grudada no balanceador
>
> Muita gente liga *sticky sessions* achando que o WebSocket precisa. A ligação, depois de aberta, já fica na mesma tarefa até o fim. Grudar só faz a pessoa voltar sempre para a tarefa cheia.
