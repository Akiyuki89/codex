import { shared } from "./shared";
import type { Career } from "./types";

export const dados: Career[] = [
  {
    slug: "analista-de-dados",
    title: "Analista de Dados",
    aliases: ["Data Analyst"],
    keywords: ["planilha", "SQL", "painel", "relatório"],
    summary: "Responde perguntas do negócio com dados e conta o que eles mostram.",
    purpose:
      "“As vendas caíram porque choveu ou porque o preço subiu?” A função existe para trocar o palpite por evidência, e avisar quando os dados não bastam.",
    tasks: [
      "Entender a pergunta por trás do pedido",
      "Consultar e limpar dados",
      "Montar gráficos e painéis",
      "Conferir se o número faz sentido",
      "Apresentar para quem não é da área",
    ],
    entry: "Boa porta de entrada, inclusive para quem vem de administração, saúde ou educação.",
    path: [
      {
        title: "Perguntas e planilhas",
        goal: "Transformar uma dúvida em algo que se mede.",
        steps: ["tabelas-linhas-e-colunas", "kpis", "north-star-metric", "metricas-de-vaidade"],
      },
      shared.sql,
      {
        title: "Consultas de análise",
        goal: "Resumir, comparar e acompanhar no tempo.",
        steps: ["sql-5", "sql-9", "sql-8", "sql-analitico-para-ml", "analise-de-coorte"],
      },
      shared.estatistica,
      shared.python,
      {
        title: "Contar a história",
        goal: "Mostrar pouco, e o que importa.",
        steps: [
          "graficos-para-ml",
          "analise-exploratoria",
          "valores-ausentes",
          "pratica-relatorio-por-cliente",
          "weekly-business-review",
        ],
      },
      {
        title: "Experimentos",
        goal: "Saber se a mudança causou o resultado.",
        steps: ["a-b-testing", "experimentos-ab", "inferencia-causal", "lgpd"],
      },
    ],
    beyond: ["Uma ferramenta de painéis, como Power BI, Looker Studio ou Tableau"],
    similar: [
      { career: "cientista-de-dados", difference: "constrói modelos que preveem" },
      { career: "analista-de-bi", difference: "cuida dos painéis oficiais" },
      { career: "engenheiro-de-dados", difference: "faz os dados chegarem" },
    ],
  },
  {
    slug: "analista-de-bi",
    title: "Analista de BI",
    aliases: ["Business Intelligence", "Desenvolvedor de BI", "Analista de Inteligência de Negócios"],
    keywords: ["Power BI", "Qlik", "painel", "indicadores"],
    summary: "Cria e mantém os painéis que a empresa inteira usa para se acompanhar.",
    purpose:
      "Se cada reunião começa discutindo qual número está certo, ninguém decide. O BI define um cálculo só, em um lugar só, atualizado sozinho.",
    tasks: [
      "Levantar indicadores com cada área",
      "Modelar os dados do painel",
      "Automatizar a atualização",
      "Controlar quem vê o quê",
      "Aposentar painéis que ninguém abre",
    ],
    entry: "Porta de entrada comum, muitas vezes a partir de planilhas.",
    path: [
      shared.sql,
      {
        title: "Modelar para relatório",
        goal: "Organizar tabelas para perguntas.",
        steps: ["grao-da-observacao", "desnormalizacao", "views", "sql-11", "azure-synapse-e-power-bi"],
      },
      {
        title: "Indicadores que servem",
        goal: "Escolher poucos números, com dono.",
        steps: ["kpis", "okrs", "balanced-scorecard", "metricas-de-vaidade", "north-star-metric"],
      },
      {
        title: "Painéis",
        goal: "Desenhar para ser entendido em segundos.",
        steps: ["graficos-para-ml", "paineis-no-grafana", "painel-de-trafego-pago", "acessibilidade-visual"],
      },
      {
        title: "Atualizar e proteger",
        goal: "Rodar todo dia, com acesso certo.",
        steps: ["cron", "contratos-de-dados-com-pandera", "seguranca-no-bigquery", "lgpd", "sql-13"],
      },
    ],
    beyond: ["Power BI com DAX, Qlik ou Tableau, conforme as vagas"],
    similar: [
      { career: "analista-de-dados", difference: "investiga perguntas novas" },
      { career: "analytics-engineer", difference: "trata a transformação como código" },
    ],
  },
  {
    slug: "engenheiro-de-dados",
    title: "Engenheiro de Dados",
    aliases: ["Engenheira de Dados", "Data Engineer"],
    keywords: ["ETL", "pipeline", "data lake", "Spark"],
    summary: "Constrói os caminhos que levam dados de muitos sistemas até quem vai usá-los.",
    purpose:
      "Relatórios e modelos só valem se o dado chega certo, no horário e uma vez só. A função é o encanamento: quando funciona, ninguém percebe.",
    tasks: [
      "Construir e agendar cargas",
      "Tratar atraso, repetição e falha",
      "Modelar tabelas de análise",
      "Vigiar qualidade",
      "Reduzir custo de consulta",
    ],
    entry: "Costuma vir de back-end, BI ou banco de dados.",
    path: [
      shared.logica,
      shared.sql,
      shared.python,
      {
        title: "Bancos a fundo",
        goal: "Ler um plano e mover dados sem travar.",
        steps: ["postgresql", "plano-de-execucao", "postgresql-13", "replicacao-logica", "mongodb"],
      },
      {
        title: "Cargas confiáveis",
        goal: "Repetir uma carga sem duplicar.",
        steps: [
          "pratica-reprocessar-sem-duplicar",
          "tempo-do-evento-e-da-ingestao",
          "idempotencia",
          "contratos-de-dados-com-pandera",
          "formatos-de-dados-para-ml",
        ],
      },
      {
        title: "Em tempo real",
        goal: "Processar enquanto acontece.",
        steps: [
          "arquitetura-orientada-a-eventos",
          "rabbitmq-ou-kafka",
          "dataflow",
          "dados-em-tempo-real-no-gcp",
          "outbox-e-inbox",
        ],
      },
      {
        title: "Nuvem de dados",
        goal: "Trabalhar com volumes grandes.",
        steps: [
          "bigquery",
          "particao-e-cluster-no-bigquery",
          "cloud-composer",
          "azure-databricks",
          "azure-data-factory",
          "gcp-13",
        ],
      },
      shared.entrega,
    ],
    beyond: ["Apache Spark e Airflow, muito pedidos em vagas"],
    similar: [
      { career: "analytics-engineer", difference: "transforma os dados que já chegaram" },
      { career: "cientista-de-dados", difference: "usa os dados para modelar" },
    ],
  },
  {
    slug: "analytics-engineer",
    title: "Engenheiro de Analytics",
    aliases: ["Analytics Engineer", "Engenheira de Analytics"],
    keywords: ["dbt", "transformação", "modelagem"],
    summary: "Transforma dados brutos em tabelas limpas, testadas e documentadas para análise.",
    purpose:
      "Fica entre quem traz os dados e quem os analisa. Leva para o SQL os cuidados do software: versão, teste, revisão e documentação.",
    tasks: [
      "Escrever transformações em SQL",
      "Testar unicidade e valores",
      "Documentar o que cada coluna significa",
      "Combinar definições com as áreas",
      "Revisar mudanças",
    ],
    entry: "Caminho natural para quem faz análise e gosta de organizar.",
    path: [
      shared.sql,
      {
        title: "Modelos de análise",
        goal: "Definir o que cada linha representa.",
        steps: [
          "grao-da-observacao",
          "sql-9",
          "desnormalizacao",
          "nomes-e-convencoes-no-banco",
          "datastream-e-dataform",
        ],
      },
      shared.ferramentas,
      {
        title: "Dados testados",
        goal: "Descobrir o erro antes do painel.",
        steps: [
          "contratos-de-dados-com-pandera",
          "pratica-defeitos-na-fonte",
          "valores-ausentes",
          "dataops",
          "integracao-e-entrega-continuas",
        ],
      },
      {
        title: "Consultas baratas",
        goal: "Pagar menos pelo mesmo resultado.",
        steps: ["bigquery", "custo-do-bigquery", "particao-e-cluster-no-bigquery", "indices", "sql-11"],
      },
      {
        title: "Falar a língua do negócio",
        goal: "Combinar um significado para cada número.",
        steps: ["kpis", "introducao-ao-ddd", "data-governance-council", "ownership-e-accountability"],
      },
    ],
    beyond: ["dbt, a ferramenta mais comum da função"],
    similar: [
      { career: "engenheiro-de-dados", difference: "traz os dados" },
      { career: "analista-de-dados", difference: "responde as perguntas" },
    ],
  },
  {
    slug: "cientista-de-dados",
    title: "Cientista de Dados",
    aliases: ["Data Scientist"],
    keywords: ["estatística", "modelos", "previsão", "experimento"],
    summary: "Usa estatística e modelos para prever, explicar e apoiar decisões.",
    purpose:
      "Quem vai cancelar? Quanto comprar para o Natal? A função formula a pergunta, constrói o modelo e, principalmente, diz o quanto se pode confiar nele.",
    tasks: [
      "Transformar um problema em pergunta de dados",
      "Explorar e preparar dados",
      "Treinar e comparar modelos",
      "Medir incerteza e erros",
      "Contar o que mudou na decisão",
    ],
    entry: "Pede matemática firme. Muita gente vem de análise de dados, estatística, física ou engenharia.",
    path: [
      shared.python,
      shared.estatistica,
      shared.sql,
      {
        title: "Preparar sem se enganar",
        goal: "Evitar que a resposta vaze para o treino.",
        steps: [
          "machine-learning-4",
          "treino-validacao-e-teste",
          "vazamento-de-dados-em-ml",
          "engenharia-de-atributos",
          "validacao-temporal",
        ],
      },
      {
        title: "Modelos",
        goal: "Do mais simples ao que ganha dele.",
        steps: [
          "baseline-em-ml",
          "regressao-linear",
          "regressao-logistica",
          "arvores-de-decisao",
          "gradient-boosting",
          "machine-learning-7",
        ],
      },
      {
        title: "Avaliar",
        goal: "Saber quando o modelo serve.",
        steps: [
          "matriz-de-confusao-precisao-e-recall",
          "limiar-e-custo-do-erro",
          "explicacao-local-com-shap",
          "machine-learning-6",
          "generalizacao-e-overfitting",
        ],
      },
      {
        title: "Causa e experimento",
        goal: "Separar coincidência de efeito.",
        steps: ["experimentos-ab", "inferencia-causal", "metodos-causais", "modelagem-bayesiana"],
      },
      {
        title: "Projeto",
        goal: "Levar um modelo até a decisão.",
        steps: ["projeto-previsao-de-inatividade", "equidade-em-modelos", "servir-modelos-com-fastapi"],
        project: "projeto-previsao-de-inatividade",
      },
    ],
    similar: [
      { career: "engenheiro-de-machine-learning", difference: "põe o modelo no ar" },
      { career: "analista-de-dados", difference: "explica o que já aconteceu" },
    ],
  },
  {
    slug: "dba",
    title: "Administrador de Banco de Dados (DBA)",
    aliases: ["Administradora de Banco de Dados", "DBA", "Database Administrator", "Database Reliability Engineer"],
    keywords: ["PostgreSQL", "backup", "tuning", "replicação"],
    summary: "Mantém os bancos de dados rápidos, protegidos e recuperáveis.",
    purpose:
      "Quando o banco para, a empresa para. A função garante que ele aguente o volume, volte depois de um desastre e não entregue dados a quem não deve.",
    tasks: [
      "Afinar consultas e índices",
      "Testar a volta do backup",
      "Cuidar de replicação e troca de servidor",
      "Planejar crescimento",
      "Revisar mudanças de estrutura",
    ],
    entry: "Vem de suporte, back-end ou análise, com gosto por detalhe.",
    path: [
      shared.linux,
      shared.sql,
      {
        title: "Por dentro do banco",
        goal: "Entender o que acontece quando duas pessoas gravam.",
        steps: ["postgresql-7", "isolamento-de-transacoes", "postgresql-10", "postgresql-16", "postgresql-3"],
      },
      {
        title: "Consultas rápidas",
        goal: "Achar e curar a consulta lenta.",
        steps: [
          "plano-de-execucao",
          "tipos-de-indice-no-postgresql",
          "receita-para-query-lenta",
          "pg-stat-statements",
          "criar-indice-em-producao",
        ],
      },
      {
        title: "Nunca perder",
        goal: "Voltar ao minuto certo.",
        steps: ["postgresql-15", "pitr", "rpo-e-rto-no-banco", "replicacao-fisica", "postgresql-18"],
      },
      {
        title: "Operar",
        goal: "Manter vivo com muita gente conectada.",
        steps: ["postgresql-19", "postgresql-20", "postgresql-21", "postgresql-22", "mongodb", "redis"],
      },
      {
        title: "Proteger",
        goal: "Dar a cada pessoa só o que precisa.",
        steps: ["postgresql-14", "permissoes-no-postgresql", "sql-injection", "criptografia-de-disco", "postgresql-26"],
        project: "postgresql-26",
      },
    ],
    similar: [
      { career: "engenheiro-de-dados", difference: "move dados entre sistemas" },
      { career: "sre", difference: "cuida da confiabilidade do sistema inteiro" },
    ],
  },
];
