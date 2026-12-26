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
