import type { ConceptMap } from "../types";

export const observabilidade = {
  "logs-metricas-e-traces": {
    slug: "logs-metricas-e-traces",
    title: "Logs, métricas e traces",
    domain: "observabilidade-e-qualidade",
    aliases: ["Sinais de observabilidade", "Telemetria", "Monitoramento"],
    keywords: ["observabilidade", "log estruturado", "métrica", "trace", "diagnóstico", "produção"],
    summary: "Três sinais que mostram o que aconteceu, com que frequência e em que parte do sistema.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Métrica", detail: "Avisa que os erros aumentaram." },
        { title: "Trace", detail: "Mostra em qual serviço." },
        { title: "Log", detail: "Traz os detalhes da falha." },
      ],
    },
    visualCaption: "Um caminho comum de investigação, do geral para o específico.",
    whatItIs: ["Métricas são números ao longo do tempo. Traces mostram o caminho de uma requisição pelos serviços. Logs são registros de eventos. Observabilidade é a capacidade de entender o sistema por esses sinais."],
    problem: ["Em produção, não dá para pausar o programa e inspecioná-lo. Os sinais precisam ter sido emitidos antes, com contexto suficiente para responder a perguntas que ninguém previu."],
    howItWorks: [
      "A aplicação emite os sinais durante a execução.",
      "Um coletor os recebe e envia ao armazenamento.",
      "Um identificador comum, como o do trace, liga os sinais da mesma requisição.",
      "Painéis e alertas usam principalmente as métricas, que são baratas de consultar.",
    ],
    whenToUse: ["Todo sistema em produção precisa ao menos de logs e métricas básicas.", "Traces valem mais quando a requisição passa por vários serviços."],
    limitations: ["Guardar tudo custa caro. Defina prazos e amostragem.", "Sinais podem vazar dados pessoais e senhas. Filtre antes de enviar."],
    example: {
      intro: "Logs estruturados com o identificador do trace permitem separar uma requisição das outras.",
      samples: [{ language: "TypeScript", code: `type Registro = { traceId: string; servico: string; mensagem: string };

const registros: Registro[] = [
  { traceId: "a1", servico: "pedidos", mensagem: "pedido recebido" },
  { traceId: "b2", servico: "pedidos", mensagem: "pedido recebido" },
  { traceId: "a1", servico: "pagamento", mensagem: "cartão recusado" },
  { traceId: "b2", servico: "pagamento", mensagem: "pagamento aprovado" },
];

registros
  .filter((registro) => registro.traceId === "a1")
  .forEach((registro) => console.log(JSON.stringify(registro)));` }],
      result: "{\"traceId\":\"a1\",\"servico\":\"pedidos\",\"mensagem\":\"pedido recebido\"}\n{\"traceId\":\"a1\",\"servico\":\"pagamento\",\"mensagem\":\"cartão recusado\"}",
      explanation: "As requisições estavam misturadas. O campo `traceId` recupera a história de uma delas, mesmo passando por dois serviços.",
    },
    commonMistake: {
      title: "Registrar frases soltas",
      description: "Um texto como “erro no pedido 42” é difícil de filtrar e somar. Registre campos separados, em JSON, com nomes estáveis.",
      sample: { language: "TypeScript", code: `console.log("erro no pedido " + id);                  // difícil de consultar
console.log(JSON.stringify({ evento: "erro_pedido", id })); // campos separados` },
    },
    related: ["rastreamento-distribuido", "metricas-do-prometheus", "percentis-de-latencia"],
  },
  "rastreamento-distribuido": {
    slug: "rastreamento-distribuido",
    title: "Rastreamento distribuído",
    domain: "observabilidade-e-qualidade",
    track: "opentelemetry",
    aliases: ["Distributed tracing", "Trace", "Span", "traceparent"],
    keywords: ["contexto", "propagação", "W3C Trace Context", "latência", "microsserviços"],
    summary: "Acompanha uma requisição por vários serviços e mostra quanto tempo cada parte levou.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "API", detail: "Inicia o trace e o primeiro span." },
        { title: "Pedidos", detail: "Continua o trace recebido." },
        { title: "Banco", detail: "Vira um span filho, com sua duração." },
      ],
    },
    visualCaption: "Todos os spans têm o mesmo identificador de trace, e cada um aponta para o anterior.",
    whatItIs: ["Um trace representa uma requisição inteira. Ele é formado por spans, operações com início, fim e atributos. A relação entre pai e filho forma uma árvore."],
    problem: ["Quando uma resposta demora e passa por cinco serviços, os logs de cada um não dizem onde o tempo foi gasto. O trace mostra a sequência e a duração de cada etapa."],
    howItWorks: [
      "O primeiro serviço cria o identificador do trace.",
      "O cabeçalho HTTP `traceparent` leva o contexto ao serviço seguinte.",
      "Cada serviço cria seus spans com o mesmo identificador de trace.",
      "O armazenamento reúne os spans e monta a árvore.",
    ],
    whenToUse: ["Sistemas com vários serviços ou filas.", "Investigação de lentidão em chamadas encadeadas."],
    limitations: ["Se um serviço não repassa o contexto, o trace se divide ali.", "Em volume alto, guarda-se apenas uma amostra, e o caso procurado pode ficar fora dela."],
    example: {
      intro: "Leia o `traceparent` recebido e crie o que será enviado ao próximo serviço.",
      samples: [{ language: "TypeScript", code: `function continuar(traceparent: string, novoSpanId: string) {
  const [versao, traceId, paiId, opcoes] = traceparent.split("-");
  return {
    traceId,
    paiId,
    proximo: [versao, traceId, novoSpanId, opcoes].join("-"),
  };
}

const recebido = "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01";
const contexto = continuar(recebido, "b7ad6b7169203331");

console.log(contexto.paiId);
console.log(contexto.proximo);` }],
      result: "00f067aa0ba902b7\n00-4bf92f3577b34da6a3ce929d0e0e4736-b7ad6b7169203331-01",
      explanation: "O identificador do trace se mantém e o do span muda. O final `01` indica que o trace foi escolhido para ser guardado. Na prática, a biblioteca do OpenTelemetry faz esse trabalho.",
    },
    commonMistake: {
      title: "Perder o contexto ao publicar em uma fila",
      description: "A instrumentação de HTTP não cobre mensagens. Envie o contexto nos metadados da mensagem e recupere-o no consumidor. Caso contrário, o trace termina na publicação.",
    },
    related: ["instrumentacao-com-opentelemetry", "arquitetura-orientada-a-eventos", "percentis-de-latencia"],
  },
  "instrumentacao-com-opentelemetry": {
    slug: "instrumentacao-com-opentelemetry",
    title: "Instrumentação com OpenTelemetry",
    domain: "observabilidade-e-qualidade",
    track: "opentelemetry",
    aliases: ["Instrumentação automática", "Instrumentação manual", "SDK do OpenTelemetry"],
    keywords: ["OTLP", "tracer", "span", "atributo", "auto-instrumentations-node", "exportador"],
    summary: "O código que faz a aplicação emitir traces, métricas e logs em um formato comum.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "Automática", items: ["Cobre HTTP, bancos e frameworks", "Quase sem mudar o código", "Não conhece as regras do negócio"] },
        { title: "Manual", items: ["Cria spans para operações suas", "Exige mudar o código", "Registra dados do domínio"] },
      ],
    },
    visualCaption: "As duas se completam: os spans manuais aparecem dentro dos automáticos.",
    whatItIs: ["Instrumentar é acrescentar ao programa a emissão de sinais. O OpenTelemetry oferece uma API para o código, um SDK que processa os sinais e o protocolo OTLP para enviá-los."],
    problem: ["Cada fornecedor de monitoramento tinha a própria biblioteca, e trocar de fornecedor exigia reescrever o código. Com um padrão aberto, muda-se só o destino dos dados."],
    howItWorks: [
      "O SDK é carregado antes da aplicação, para conseguir observar as bibliotecas.",
      "As instrumentações prontas criam spans para HTTP, bancos e frameworks.",
      "Seu código cria spans próprios com um `tracer`.",
      "O exportador envia tudo por OTLP a um coletor ou serviço.",
    ],
    whenToUse: ["Comece pela automática em qualquer serviço.", "Acrescente spans manuais nas operações que você precisa explicar."],
    limitations: ["Cada span tem um custo. Evite criá-los dentro de laços grandes.", "Sem o SDK configurado, a API não faz nada e também não avisa."],
    example: {
      intro: "Crie um span para o fechamento de um pedido e registre a falha, se houver.",
      samples: [{ language: "TypeScript", external: true, code: `import { SpanStatusCode, trace } from "@opentelemetry/api";

const tracer = trace.getTracer("pedidos");

export function fecharPedido(id: string, cobrar: () => Promise<void>) {
  return tracer.startActiveSpan("fechar pedido", async (span) => {
    span.setAttribute("pedido.id", id);
    try {
      await cobrar();
    } catch (erro) {
      span.recordException(erro as Error);
      span.setStatus({ code: SpanStatusCode.ERROR });
      throw erro;
    } finally {
      span.end();
    }
  });
}` }],
      result: "Cada chamada gera o span \"fechar pedido\" com o atributo pedido.id.\nSe a cobrança falhar, o span é marcado com erro.",
      explanation: "`startActiveSpan` torna o span atual, e os criados durante `cobrar` ficam abaixo dele. O erro é relançado, para a instrumentação não mudar o comportamento.",
    },
    commonMistake: {
      title: "Carregar o SDK depois da aplicação",
      description: "As bibliotecas já importadas não são instrumentadas. Em Node.js com CommonJS, carregue o registro pela linha de comando. Projetos com módulos ES pedem uma configuração adicional, descrita na documentação.",
      sample: { language: "Bash", code: `OTEL_SERVICE_NAME=pedidos \\
OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318 \\
node --require @opentelemetry/auto-instrumentations-node/register app.js` },
    },
    related: ["rastreamento-distribuido", "opentelemetry-collector", "servidor-http-no-node"],
  },
  "opentelemetry-collector": {
    slug: "opentelemetry-collector",
    title: "OpenTelemetry Collector",
    domain: "observabilidade-e-qualidade",
    track: "opentelemetry",
    aliases: ["Collector", "OTel Collector", "Coletor"],
    keywords: ["OTLP", "receiver", "processor", "exporter", "pipeline", "YAML"],
    summary: "Um serviço que recebe sinais das aplicações, os processa e os envia ao destino.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Receivers", detail: "Recebem os sinais, por exemplo via OTLP." },
        { title: "Processors", detail: "Agrupam, filtram e limitam memória." },
        { title: "Exporters", detail: "Enviam a um ou mais destinos." },
      ],
    },
    visualCaption: "As aplicações conhecem só o coletor. Os destinos ficam na configuração dele.",
    whatItIs: ["O Collector é um programa à parte, configurado em YAML. Ele fica entre as aplicações e as ferramentas que guardam os dados."],
    problem: ["Se cada aplicação envia direto ao fornecedor, credenciais, repetição de envio e filtros se repetem em todas. O coletor centraliza essas tarefas."],
    howItWorks: [
      "A configuração declara receivers, processors e exporters.",
      "A seção `service.pipelines` liga as peças para cada tipo de sinal.",
      "Os processors rodam na ordem em que são listados.",
      "Uma peça declarada, mas fora de um pipeline, não é usada.",
    ],
    whenToUse: ["Vários serviços enviando sinais.", "Quando é preciso remover dados sensíveis ou enviar a mais de um destino."],
    limitations: ["É mais um serviço para operar e monitorar.", "Se ele parar, os sinais podem se perder.", "Componentes variam conforme a distribuição instalada."],
    example: {
      intro: "Receba traces por OTLP e mostre-os no terminal do coletor.",
      samples: [{ language: "YAML", code: `receivers:
  otlp:
    protocols:
      grpc:
        endpoint: localhost:4317
      http:
        endpoint: localhost:4318

processors:
  memory_limiter:
    check_interval: 1s
    limit_mib: 256
  batch:

exporters:
  debug:
    verbosity: detailed

service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [memory_limiter, batch]
      exporters: [debug]` }],
      result: "Os spans enviados para as portas 4317 (gRPC) ou 4318 (HTTP)\naparecem no terminal do coletor.",
      explanation: "O limitador de memória vem primeiro, para recusar dados antes que o processo fique sem memória. Em um contêiner, use `0.0.0.0` no lugar de `localhost`.",
    },
    commonMistake: {
      title: "Declarar o exporter e esquecer o pipeline",
      description: "A configuração é aceita, o coletor inicia e nada chega ao destino. Confira se cada peça aparece em `service.pipelines`.",
    },
    related: ["instrumentacao-com-opentelemetry", "logs-metricas-e-traces", "docker-compose"],
  },
  "metricas-do-prometheus": {
    slug: "metricas-do-prometheus",
    title: "Métricas do Prometheus",
    domain: "observabilidade-e-qualidade",
    track: "prometheus-grafana",
    aliases: ["Counter", "Gauge", "Histogram", "Tipos de métrica", "/metrics"],
    keywords: ["contador", "medidor", "histograma", "rótulo", "label", "cardinalidade", "scrape"],
    summary: "Números com nome e rótulos, que o Prometheus busca na aplicação em intervalos regulares.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "Counter", items: ["Só aumenta ou volta a zero", "Requisições, erros"] },
        { title: "Gauge", items: ["Sobe e desce", "Memória, itens na fila"] },
        { title: "Histogram", items: ["Conta valores por faixa", "Duração, tamanho"] },
      ],
    },
    visualCaption: "O tipo da métrica define quais consultas fazem sentido.",
    whatItIs: ["Cada combinação de nome e rótulos forma uma série temporal. A aplicação expõe os valores atuais em texto, em geral em `/metrics`, e o Prometheus guarda o histórico."],
    problem: ["Contar erros lendo logs é lento e caro. Uma métrica guarda apenas números, o que permite consultar meses de dados e disparar alertas."],
    howItWorks: [
      "A aplicação atualiza os valores em memória.",
      "O Prometheus acessa `/metrics` no intervalo configurado.",
      "Cada valor é gravado com o instante da coleta.",
      "Os rótulos permitem filtrar e agrupar nas consultas.",
    ],
    whenToUse: ["Taxa de requisições, erros e duração de cada serviço.", "Uso de recursos, como memória e conexões."],
    limitations: ["Valores entre duas coletas não são vistos.", "Não guarda casos individuais. Para isso, use logs ou traces.", "Tarefas muito curtas podem terminar antes de serem coletadas."],
    example: {
      intro: "Conte requisições e produza o texto que o Prometheus lê.",
      samples: [{ language: "TypeScript", code: `const totais = new Map<string, number>();

function contar(rota: string, status: number) {
  const rotulos = \`rota="\${rota}",status="\${status}"\`;
  totais.set(rotulos, (totais.get(rotulos) ?? 0) + 1);
}

contar("/pedidos", 200);
contar("/pedidos", 200);
contar("/pedidos", 500);

console.log("# HELP http_requests_total Requisições atendidas.");
console.log("# TYPE http_requests_total counter");
for (const [rotulos, total] of totais) {
  console.log(\`http_requests_total{\${rotulos}} \${total}\`);
}` }],
      result: "# HELP http_requests_total Requisições atendidas.\n# TYPE http_requests_total counter\nhttp_requests_total{rota=\"/pedidos\",status=\"200\"} 2\nhttp_requests_total{rota=\"/pedidos\",status=\"500\"} 1",
      explanation: "Cada status gerou uma série. Em um projeto real, use uma biblioteca cliente, que também trata caracteres especiais nos rótulos.",
    },
    commonMistake: {
      title: "Usar um identificador como rótulo",
      description: "Um rótulo com o id do usuário cria uma série por pessoa e pode esgotar a memória do Prometheus. Use valores de um conjunto pequeno, como a rota `/pedidos/:id`, e não o endereço completo.",
    },
    related: ["promql", "alertas-no-prometheus", "logs-metricas-e-traces"],
  },
  promql: {
    slug: "promql",
    title: "PromQL",
    domain: "observabilidade-e-qualidade",
    track: "prometheus-grafana",
    aliases: ["Consultas no Prometheus", "Prometheus Query Language"],
    keywords: ["rate", "sum by", "histogram_quantile", "série temporal", "taxa de erros"],
    summary: "A linguagem para filtrar, calcular taxas e agrupar as séries guardadas no Prometheus.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Selecionar", detail: "Nome, rótulos e janela de tempo." },
        { title: "Calcular", detail: "`rate` transforma o contador em taxa." },
        { title: "Agrupar", detail: "`sum by` reúne as séries." },
      ],
    },
    visualCaption: "Para contadores, a ordem importa: primeiro `rate`, depois `sum`.",
    whatItIs: ["PromQL é a linguagem de consulta do Prometheus. Uma expressão devolve séries com valores em um instante ou ao longo de um período. O Grafana a usa nos painéis, e as regras de alerta, nas condições."],
    problem: ["O valor bruto de um contador diz pouco: 1.203.442 requisições desde quando? A linguagem o transforma em respostas como “quantas por segundo nos últimos cinco minutos”."],
    howItWorks: [
      "`{status=~\"5..\"}` escolhe séries pelos rótulos.",
      "`[5m]` seleciona os valores dos últimos cinco minutos.",
      "`rate` calcula o aumento médio por segundo e trata reinícios do contador.",
      "`sum by (rota)` soma as séries, mantendo só o rótulo indicado.",
    ],
    whenToUse: ["Painéis e alertas sobre métricas.", "Investigação pontual na interface do Prometheus."],
    limitations: ["A janela precisa conter ao menos duas coletas. Quatro vezes o intervalo de coleta é uma folga comum.", "Percentis de histogramas são estimativas que dependem das faixas."],
    example: {
      intro: "Calcule a proporção de respostas com erro 5xx nos últimos cinco minutos.",
      samples: [{ language: "PromQL", code: `sum(rate(http_requests_total{status=~"5.."}[5m]))
/
sum(rate(http_requests_total[5m]))` }],
      result: "Com 95 respostas 200 e 5 respostas 500 por minuto, o resultado é 0.05,\nou seja, 5% de erros.",
      explanation: "As duas partes são taxas por segundo, e a divisão resulta em uma proporção. Sem requisições no período, não há valor útil.",
    },
    commonMistake: {
      title: "Somar antes de calcular a taxa",
      description: "Quando uma instância reinicia, a soma cai, e `rate` entende essa queda como um reinício de tudo. Calcule a taxa de cada série e depois some.",
      sample: { language: "PromQL", code: `# Errado: esconde o reinício de cada instância
rate(sum(http_requests_total)[5m:])

# Certo
sum(rate(http_requests_total[5m]))` },
    },
    related: ["metricas-do-prometheus", "alertas-no-prometheus", "paineis-no-grafana"],
  },
  "alertas-no-prometheus": {
    slug: "alertas-no-prometheus",
    title: "Alertas no Prometheus",
    domain: "observabilidade-e-qualidade",
    track: "prometheus-grafana",
    aliases: ["Alertmanager", "Regra de alerta", "Alerting rule"],
    keywords: ["for", "pending", "firing", "plantão", "notificação", "sintoma"],
    summary: "Regras que avaliam uma consulta e avisam quando a condição persiste.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Condição", detail: "A consulta passa do limite." },
        { title: "Pendente", detail: "Espera o tempo definido em `for`." },
        { title: "Disparado", detail: "O Alertmanager notifica a equipe." },
      ],
    },
    visualCaption: "Se a condição deixa de valer durante a espera, ninguém é avisado.",
    whatItIs: ["Uma regra de alerta é uma expressão PromQL com um tempo mínimo e informações para quem recebe. O Prometheus avalia a regra, e o Alertmanager agrupa e envia as notificações."],
    problem: ["Ninguém olha painéis o dia inteiro. O alerta chama uma pessoa quando algo precisa de ação e deve ficar em silêncio no restante do tempo."],
    howItWorks: [
      "O Prometheus avalia a expressão em intervalos regulares.",
      "Cada série devolvida pela expressão vira um alerta pendente.",
      "Depois do tempo em `for`, o alerta dispara.",
      "O Alertmanager agrupa, silencia e encaminha para o canal certo.",
    ],
    whenToUse: ["Sintomas que afetam pessoas, como erros e lentidão.", "Limites com prazo para agir, como disco que vai encher."],
    limitations: ["Se o Prometheus parar, os alertas param. Monitore-o de fora.", "Alertas demais são ignorados. Remova os que não levam a uma ação."],
    example: {
      intro: "Avise quando mais de 5% das respostas falharem por dez minutos.",
      samples: [{ language: "YAML", code: `groups:
  - name: loja
    rules:
      - alert: MuitosErros
        expr: |
          sum(rate(http_requests_total{status=~"5.."}[5m]))
            / sum(rate(http_requests_total[5m])) > 0.05
        for: 10m
        labels:
          severity: critical
        annotations:
          summary: "{{ $value | humanizePercentage }} das respostas com erro"` }],
      result: "Com 10% de erros constantes, o alerta fica pendente por dez minutos\ne depois dispara: \"10% das respostas com erro\".",
      explanation: "Os rótulos servem para encaminhar o alerta. As anotações ajudam quem o recebe. Inclua nelas um link para as instruções de resposta.",
    },
    commonMistake: {
      title: "Alertar pela causa em vez do sintoma",
      description: "CPU em 90% pode ser uso normal, e acordar alguém por isso gera desconfiança. Alerte sobre o que as pessoas sentem e use a CPU no painel, para investigar.",
    },
    related: ["promql", "paineis-no-grafana", "circuit-breaker"],
  },
  "paineis-no-grafana": {
    slug: "paineis-no-grafana",
    title: "Painéis no Grafana",
    domain: "observabilidade-e-qualidade",
    track: "prometheus-grafana",
    aliases: ["Dashboard", "Data source", "Fonte de dados"],
    keywords: ["gráfico", "visualização", "provisionamento", "variável", "RED"],
    summary: "Telas que reúnem consultas a uma ou mais fontes de dados em gráficos.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Fonte de dados", detail: "Prometheus, PostgreSQL e outras." },
        { title: "Consulta", detail: "Usa a linguagem da fonte." },
        { title: "Visualização", detail: "Gráfico, tabela ou número." },
      ],
    },
    visualCaption: "O Grafana consulta os dados onde eles estão. Quem guarda o histórico é a fonte.",
    whatItIs: ["Um dashboard do Grafana é um conjunto de visualizações, cada uma com sua consulta. Variáveis no topo permitem usar a mesma tela para vários serviços ou ambientes."],
    problem: ["Consultas soltas exigem que cada pessoa saiba o que procurar. Um painel guarda as perguntas mais úteis e mostra as respostas lado a lado, no mesmo período."],
    howItWorks: [
      "Você cadastra a fonte de dados.",
      "Cada visualização define consulta, unidade e formato.",
      "O período escolhido vale para a tela inteira.",
      "Arquivos de provisionamento recriam fontes e painéis em outra instalação.",
    ],
    whenToUse: ["Visão geral de um serviço: taxa de requisições, erros e duração.", "Comparação de sinais durante um incidente."],
    limitations: ["Um painel não substitui alertas: ele depende de alguém olhando.", "Consultas pesadas com atualização frequente sobrecarregam a fonte.", "Telas com dezenas de gráficos dificultam achar o importante."],
    example: {
      intro: "Cadastre o Prometheus por arquivo, em `provisioning/datasources/prometheus.yaml`.",
      samples: [{ language: "YAML", external: true, code: `apiVersion: 1

datasources:
  - name: Prometheus
    type: prometheus
    access: proxy
    url: http://prometheus:9090
    isDefault: true
    editable: false` }],
      result: "Ao iniciar, o Grafana já tem a fonte Prometheus como padrão.",
      explanation: "Com `access: proxy`, é o servidor do Grafana que acessa o Prometheus, e não o navegador. O endereço usa o nome do serviço na rede de contêineres.",
    },
    commonMistake: {
      title: "Mostrar só a média da duração",
      description: "A média esconde as requisições lentas. Mostre percentis, como o p95, ao lado da taxa de requisições.",
      sample: { language: "PromQL", code: `histogram_quantile(
  0.95,
  sum by (le) (rate(http_request_duration_seconds_bucket[5m]))
)` },
    },
    related: ["promql", "percentis-de-latencia", "docker-compose"],
  },
  "quality-gate": {
    slug: "quality-gate",
    title: "Quality gate",
    domain: "observabilidade-e-qualidade",
    track: "sonarqube",
    aliases: ["Portão de qualidade", "Sonar way", "Código novo"],
    keywords: ["cobertura", "duplicação", "issues", "new code", "análise estática"],
    summary: "Um conjunto de condições que o código precisa atender para ser aprovado.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Análise", detail: "Mede problemas, cobertura e duplicação." },
        { title: "Condições", detail: "Compara cada medida com o limite." },
        { title: "Resultado", detail: "Aprovado ou reprovado." },
      ],
    },
    visualCaption: "Basta uma condição não atendida para reprovar o projeto.",
    whatItIs: ["Quality gate é o recurso do SonarQube que resume a análise em aprovado ou reprovado. O padrão, chamado Sonar way, avalia o código novo, e não o projeto inteiro."],
    problem: ["Exigir que um sistema antigo corrija tudo de uma vez paralisa a equipe. Ao cobrar só o código novo, a qualidade melhora conforme os arquivos são alterados."],
    howItWorks: [
      "Você define o que é código novo, por exemplo, desde a versão anterior.",
      "A análise mede apenas as linhas novas ou alteradas.",
      "O Sonar way exige zero problemas novos, pontos de segurança revisados, cobertura mínima de 80% e no máximo 3% de duplicação.",
      "Cobertura e duplicação são ignoradas em mudanças com menos de 20 linhas.",
    ],
    whenToUse: ["Como verificação obrigatória antes do merge.", "Para adotar análise em um projeto com muitos problemas antigos."],
    limitations: ["Cobertura mostra que a linha rodou, não que o resultado foi conferido.", "Análise estática não entende a regra de negócio.", "Há falsos positivos, que alguém precisa avaliar."],
    example: {
      intro: "Uma versão simplificada das condições do Sonar way.",
      samples: [{ language: "TypeScript", code: `interface CodigoNovo {
  problemas: number;
  segurancaRevisada: number; // %
  linhas: number;
  linhasACobrir: number;
  cobertura: number; // %
  duplicacao: number; // %
}

function reprovacoes(codigo: CodigoNovo): string[] {
  const motivos: string[] = [];
  if (codigo.problemas > 0) motivos.push("problemas novos");
  if (codigo.segurancaRevisada < 100) motivos.push("segurança");
  if (codigo.linhasACobrir >= 20 && codigo.cobertura < 80) motivos.push("cobertura");
  if (codigo.linhas >= 20 && codigo.duplicacao > 3) motivos.push("duplicação");
  return motivos;
}

const base = { problemas: 0, segurancaRevisada: 100, cobertura: 60, duplicacao: 0 };
const grande = reprovacoes({ ...base, linhas: 150, linhasACobrir: 90 });
const pequena = reprovacoes({ ...base, linhas: 8, linhasACobrir: 5 });

console.log(grande.join(", ") || "aprovado");
console.log(pequena.join(", ") || "aprovado");` }],
      result: "cobertura\naprovado",
      explanation: "As duas mudanças têm 60% de cobertura. A pequena passa porque, com poucas linhas, a porcentagem oscila demais para ser um bom critério.",
    },
    commonMistake: {
      title: "Escrever testes só para subir a cobertura",
      description: "Um teste que executa o código sem verificar o resultado aumenta o número e não encontra defeitos. Use a cobertura para achar o que não foi testado.",
      sample: { language: "TypeScript", code: `it("calcula o frete", () => {
  calcularFrete(10); // a linha conta como coberta, mas nada é verificado
});` },
    },
    related: ["analise-com-sonarqube", "pull-requests", "integracao-e-entrega-continuas"],
  },
  "analise-com-sonarqube": {
    slug: "analise-com-sonarqube",
    title: "Análise com SonarQube",
    domain: "observabilidade-e-qualidade",
    track: "sonarqube",
    aliases: ["Análise estática", "SonarScanner", "sonar-project.properties"],
    keywords: ["scanner", "LCOV", "cobertura", "bug", "vulnerabilidade", "code smell"],
    summary: "Examina o código sem executá-lo e aponta defeitos, vulnerabilidades e trechos difíceis de manter.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Testes", detail: "Geram o relatório de cobertura." },
        { title: "Scanner", detail: "Analisa o código e envia o relatório." },
        { title: "Servidor", detail: "Calcula medidas e quality gate." },
      ],
    },
    visualCaption: "O scanner roda no seu pipeline. O servidor guarda o histórico e mostra os resultados.",
    whatItIs: ["Análise estática lê o código-fonte e procura padrões conhecidos de problema. No SonarQube, um scanner faz a leitura e o servidor reúne os resultados de cada projeto."],
    problem: ["Alguns defeitos se repetem e cansam quem revisa: valor nulo não tratado, consulta montada com texto do usuário, código duplicado. A ferramenta aponta esses casos, e a revisão humana cuida do restante."],
    howItWorks: [
      "Os testes rodam antes e geram um arquivo de cobertura.",
      "O scanner lê a configuração, analisa os arquivos e envia o resultado.",
      "O servidor processa o relatório e calcula o quality gate.",
      "O pipeline pode esperar esse resultado e falhar se for reprovado.",
    ],
    whenToUse: ["Projetos com várias pessoas ou muitos repositórios.", "Para acompanhar a evolução de um código antigo."],
    limitations: ["Não substitui testes nem revisão.", "O SonarQube não roda seus testes: sem o relatório, a cobertura aparece como zero.", "Recursos como análise de pull requests dependem da edição contratada."],
    example: {
      intro: "Configure um projeto TypeScript em `sonar-project.properties`, na raiz.",
      samples: [{ language: "Properties", external: true, code: `sonar.projectKey=loja
sonar.sources=src
sonar.tests=src
sonar.test.inclusions=src/**/*.test.ts
sonar.exclusions=src/**/*.test.ts
sonar.javascript.lcov.reportPaths=coverage/lcov.info
sonar.qualitygate.wait=true` }],
      result: "O scanner envia o código, os testes e a cobertura ao servidor.\nSe o quality gate reprovar, o comando termina com erro.",
      explanation: "`sonar.javascript.lcov.reportPaths` também vale para TypeScript. As duas listas com `*.test.ts` impedem que o mesmo arquivo conte como código e como teste.",
    },
    commonMistake: {
      title: "Clonar o repositório sem histórico",
      description: "O `actions/checkout` traz só o último commit. Sem histórico, o SonarQube não sabe de quando é cada linha e pode errar o que é código novo. Peça o histórico completo.",
      sample: { language: "YAML", code: `- uses: actions/checkout@v7
  with:
    fetch-depth: 0
- run: npm ci
- run: npm test -- --coverage
- uses: SonarSource/sonarqube-scan-action@v9
  env:
    SONAR_TOKEN: \${{ secrets.SONAR_TOKEN }}
    SONAR_HOST_URL: \${{ vars.SONAR_HOST_URL }}` },
    },
    related: ["quality-gate", "workflow-do-github-actions", "segredos-no-github-actions"],
  },
} satisfies ConceptMap;
