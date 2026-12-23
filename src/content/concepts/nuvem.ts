import type { ConceptMap } from "../types";

export const nuvem = {
  "iam-na-aws": {
    slug: "iam-na-aws",
    title: "IAM na AWS",
    domain: "infraestrutura-devops",
    track: "aws",
    aliases: ["IAM", "Identity and Access Management", "Política IAM"],
    keywords: ["permissão", "função", "role", "menor privilégio", "segurança"],
    summary: "Define quem pode fazer o quê, e em quais recursos, dentro de uma conta da AWS.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Identidade", detail: "Uma pessoa ou aplicação." },
        { title: "Políticas", detail: "Permitem ou negam ações." },
        { title: "Recurso", detail: "O acesso ocorre só se for permitido." },
      ],
    },
    visualCaption: "Sem permissão explícita, a resposta é não. Uma negação explícita vence qualquer permissão.",
    whatItIs: ["O IAM, Identity and Access Management, controla o acesso aos serviços da AWS. Políticas em JSON listam ações, recursos e condições e são associadas a usuários, grupos ou funções (roles)."],
    problem: ["Uma credencial com acesso total, se vazar, compromete a conta inteira. Permissões pequenas limitam o estrago e deixam claro o que cada aplicação faz."],
    howItWorks: [
      "Toda chamada à AWS é assinada por uma identidade.",
      "O serviço reúne as políticas que se aplicam ao pedido.",
      "Uma negação explícita encerra a avaliação.",
      "Sem negação, é preciso haver uma permissão que cubra a ação e o recurso.",
    ],
    whenToUse: ["Sempre: qualquer uso da AWS passa pelo IAM.", "Use funções para aplicações, pois elas recebem credenciais temporárias."],
    limitations: ["Políticas podem se somar de vários lugares, o que dificulta prever o resultado. O simulador e o Access Analyzer ajudam.", "O IAM não controla o que o usuário final pode fazer dentro da sua aplicação."],
    example: {
      intro: "Uma política que permite apenas ler objetos de uma pasta.",
      samples: [{ language: "JSON", code: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::relatorios-exemplo/publicos/*"
    }
  ]
}` }],
      result: "Ler publicos/janeiro.pdf → permitido\nLer internos/salarios.pdf → negado\nApagar publicos/janeiro.pdf → negado",
      explanation: "`Version` é a versão da linguagem de políticas, não uma data que você escolhe. O que não foi listado continua negado.",
    },
    commonMistake: {
      title: "Liberar tudo para fazer funcionar",
      description: "`\"Action\": \"*\"` com `\"Resource\": \"*\"` resolve o erro e abre a conta inteira. Leia a mensagem de acesso negado, que informa a ação que falta, e libere só ela.",
    },
    related: ["amazon-s3", "aws-lambda", "microsoft-entra-id"],
  },
  "amazon-s3": {
    slug: "amazon-s3",
    title: "Amazon S3",
    domain: "infraestrutura-devops",
    track: "aws",
    aliases: ["S3", "Simple Storage Service", "Bucket", "Armazenamento de objetos"],
    keywords: ["arquivo", "upload", "URL assinada", "nuvem", "backup"],
    summary: "Serviço da AWS para guardar arquivos como objetos, identificados por uma chave.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "Bucket", items: ["Contêiner de objetos.", "Pertence a uma região."] },
        { title: "Chave", items: ["`fotos/2026/praia.jpg`", "As barras fazem parte do nome."] },
        { title: "Objeto", items: ["Conteúdo e metadados.", "É substituído por inteiro."] },
      ],
    },
    visualCaption: "Não há pastas de verdade: a chave é um texto que pode conter barras.",
    whatItIs: ["O S3, Simple Storage Service, guarda objetos em buckets. Cada objeto tem uma chave, o conteúdo e metadados, e é acessado por HTTP."],
    problem: ["Arquivos no disco de um servidor somem com ele e não são vistos pelas outras réplicas. O armazenamento de objetos fica fora das máquinas e cresce sem que você administre discos."],
    howItWorks: [
      "Você cria um bucket em uma região.",
      "Envia objetos com uma chave única dentro dele.",
      "Os objetos são privados por padrão. O acesso é dado por políticas ou URLs assinadas temporárias.",
      "Regras de ciclo de vida movem ou apagam objetos antigos.",
    ],
    whenToUse: ["Imagens, documentos e uploads de usuários.", "Backups e arquivos de log.", "Arquivos estáticos, em geral com uma CDN à frente."],
    limitations: ["Não é um sistema de arquivos: nas classes comuns, alterar um trecho exige enviar o objeto de novo.", "Não substitui um banco para consultas por conteúdo.", "Há cobrança por armazenamento, requisições e tráfego de saída."],
    example: {
      intro: "Envie um arquivo e gere um link que vale por cinco minutos, usando a AWS CLI.",
      samples: [{ language: "Bash", code: `aws s3 cp relatorio.pdf s3://relatorios-exemplo/publicos/relatorio.pdf

aws s3 presign s3://relatorios-exemplo/publicos/relatorio.pdf \\
  --expires-in 300` }],
      result: "upload: ./relatorio.pdf to s3://relatorios-exemplo/publicos/relatorio.pdf\nhttps://relatorios-exemplo.s3.amazonaws.com/publicos/relatorio.pdf?X-Amz-...",
      explanation: "Quem tiver o link baixa o arquivo até o prazo acabar, sem precisar de conta. O bucket continua privado.",
    },
    commonMistake: {
      title: "Tornar o bucket público para mostrar um arquivo",
      description: "Isso pode expor todo o conteúdo, inclusive o que será enviado depois. Use URLs assinadas ou uma CDN com acesso restrito ao bucket.",
    },
    related: ["iam-na-aws", "aws-lambda", "cache"],
  },
  "aws-lambda": {
    slug: "aws-lambda",
    title: "AWS Lambda",
    domain: "infraestrutura-devops",
    track: "aws",
    aliases: ["Lambda", "Serverless", "Função como serviço", "FaaS"],
    keywords: ["evento", "cold start", "função", "escala", "sob demanda"],
    summary: "Executa uma função em resposta a eventos, sem que você administre servidores.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Evento", detail: "Um arquivo novo ou requisição HTTP." },
        { title: "Lambda", detail: "Prepara um ambiente e chama a função." },
        { title: "Resultado", detail: "O ambiente pode ser reaproveitado." },
      ],
    },
    visualCaption: "Cada ambiente atende um evento por vez no modelo tradicional. Mais eventos simultâneos criam mais ambientes.",
    whatItIs: ["O Lambda é o serviço de funções da AWS. Você envia o código, define o que o aciona e paga conforme as execuções e o tempo de uso."],
    problem: ["Manter um servidor ligado para uma tarefa que roda poucas vezes por dia desperdiça recursos. Dimensionar para picos raros também. O Lambda cria capacidade conforme os eventos chegam."],
    howItWorks: [
      "Um serviço, como S3 ou API Gateway, gera um evento.",
      "O Lambda reaproveita um ambiente livre ou cria outro, o que causa a partida a frio.",
      "A função recebe o evento e devolve um resultado.",
      "Ambientes ociosos são encerrados depois de um tempo.",
    ],
    whenToUse: ["Processar arquivos enviados.", "Tarefas agendadas e integrações.", "APIs com tráfego irregular."],
    limitations: ["Uma execução comum dura no máximo 15 minutos.", "A partida a frio acrescenta latência.", "O ambiente é temporário. Guarde estado fora da função.", "Muitas execuções simultâneas podem esgotar as conexões do banco."],
    example: {
      intro: "Uma função que responde a uma requisição HTTP.",
      samples: [{ language: "TypeScript", code: `interface Evento {
  queryStringParameters?: { nome?: string };
}

const handler = async (evento: Evento) => {
  const nome = evento.queryStringParameters?.nome ?? "mundo";
  return {
    statusCode: 200,
    body: JSON.stringify({ mensagem: \`Olá, \${nome}\` }),
  };
};

const resposta = await handler({ queryStringParameters: { nome: "Ana" } });
console.log(resposta.statusCode, resposta.body);` }],
      result: "200 {\"mensagem\":\"Olá, Ana\"}",
      explanation: "No Lambda, `handler` seria exportada e chamada pelo serviço. As duas últimas linhas simulam essa chamada e mostram como testar sem a nuvem.",
    },
    commonMistake: {
      title: "Supor que cada evento chega uma só vez",
      description: "Vários gatilhos repetem a entrega em caso de falha. Sem idempotência, um mesmo pedido pode ser processado duas vezes.",
    },
    related: ["idempotencia", "arquitetura-orientada-a-eventos", "cloud-run"],
  },
  "cloud-run": {
    slug: "cloud-run",
    title: "Cloud Run",
    domain: "infraestrutura-devops",
    track: "gcp",
    aliases: ["Google Cloud Run", "Contêiner serverless"],
    keywords: ["contêiner", "escala a zero", "concorrência", "HTTP", "PORT"],
    summary: "Executa contêineres no Google Cloud e ajusta a quantidade conforme o tráfego, inclusive até zero.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Imagem", detail: "Um contêiner que escuta uma porta." },
        { title: "Cloud Run", detail: "Publica com HTTPS." },
        { title: "Instâncias", detail: "Aumentam e diminuem com as requisições." },
      ],
    },
    visualCaption: "Sem tráfego e sem mínimo configurado, nenhuma instância fica ligada.",
    whatItIs: ["O Cloud Run é um serviço gerenciado do Google Cloud para rodar contêineres. Ele atende requisições (services) ou executa tarefas que terminam (jobs)."],
    problem: ["O Kubernetes oferece muito controle, mas exige operar um cluster. Para uma API em um contêiner, o Cloud Run entrega endereço, HTTPS e escala sem essa administração."],
    howItWorks: [
      "Você envia uma imagem ou o código-fonte.",
      "O contêiner deve escutar a porta informada na variável `PORT`.",
      "Cada instância pode atender várias requisições ao mesmo tempo.",
      "Cada publicação cria uma revisão, e o tráfego pode ser dividido entre revisões.",
    ],
    whenToUse: ["APIs e sites em contêiner.", "Tráfego irregular, em que escalar a zero compensa.", "Tarefas em lote, com jobs."],
    limitations: ["O sistema de arquivos local é temporário.", "Escalar a zero traz partida a frio. Um mínimo de instâncias evita isso, com custo.", "Requisições têm tempo máximo de execução."],
    example: {
      intro: "Publique uma imagem de exemplo do Google com a CLI.",
      samples: [{ language: "Bash", code: `gcloud run deploy ola \\
  --image=us-docker.pkg.dev/cloudrun/container/hello \\
  --region=southamerica-east1 \\
  --allow-unauthenticated` }],
      result: "Service [ola] revision [ola-...] has been deployed\nand is serving 100 percent of traffic.\nService URL: https://ola-...",
      explanation: "A região escolhida é São Paulo. `--allow-unauthenticated` torna o serviço público. Sem essa opção, só identidades autorizadas podem chamá-lo.",
    },
    commonMistake: {
      title: "Fixar a porta no código",
      description: "O serviço considera a instância pronta quando ela escuta em `PORT`. Leia essa variável e escute em `0.0.0.0`, não só em `localhost`.",
    },
    related: ["conteineres", "aws-lambda", "variaveis-de-ambiente"],
  },
  bigquery: {
    slug: "bigquery",
    title: "BigQuery",
    domain: "infraestrutura-devops",
    track: "gcp",
    aliases: ["Data warehouse", "Armazém de dados"],
    keywords: ["análise", "OLAP", "colunar", "SQL", "partição"],
    summary: "Serviço do Google Cloud para analisar grandes volumes de dados com SQL.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "Banco transacional", items: ["Guarda por linha.", "Muitas operações pequenas."] },
        { title: "BigQuery", items: ["Guarda por coluna.", "Poucas consultas sobre muitos dados."] },
      ],
    },
    visualCaption: "Ler só as colunas necessárias reduz o volume processado.",
    whatItIs: ["O BigQuery é um armazém de dados gerenciado. Separa armazenamento e processamento e distribui cada consulta entre muitas máquinas."],
    problem: ["Rodar relatórios pesados no banco da aplicação disputa recursos com os usuários. Um armazém analítico recebe uma cópia dos dados e foi feito para varrer grandes volumes."],
    howItWorks: [
      "Os dados são guardados em formato colunar.",
      "A consulta lê apenas as colunas mencionadas.",
      "Tabelas particionadas, por exemplo por data, permitem ignorar partes inteiras.",
      "No modelo sob demanda, a cobrança depende dos dados processados.",
    ],
    whenToUse: ["Relatórios e análises históricas.", "Cruzar dados de vários sistemas.", "Explorar eventos e logs em grande volume."],
    limitations: ["Não serve para responder a cada clique da aplicação: a latência é maior que a de um banco transacional.", "Uma consulta descuidada pode custar caro. Defina limites de bytes.", "Muitas alterações de linhas individuais não são o uso ideal."],
    example: {
      intro: "Conte os nomes mais registrados no Texas, em um conjunto de dados público.",
      samples: [{ language: "SQL", external: true, code: `SELECT name, SUM(number) AS total
FROM \`bigquery-public-data.usa_names.usa_1910_2013\`
WHERE state = 'TX'
GROUP BY name
ORDER BY total DESC
LIMIT 3;` }],
      result: "Três linhas, com as colunas name e total, da maior para a menor.",
      explanation: "A consulta processa só `name`, `number` e `state`. O editor mostra a estimativa de bytes antes da execução.",
    },
    commonMistake: {
      title: "Usar SELECT * com LIMIT para economizar",
      description: "Em uma tabela comum, `LIMIT` reduz o que é mostrado, não o que é lido. Escolha as colunas e filtre pela partição. Para espiar os dados, use a pré-visualização, que é gratuita.",
      sample: { language: "SQL", code: `-- Pode ler a tabela inteira
SELECT * FROM vendas.pedidos LIMIT 10;` },
    },
    related: ["agregacao-com-group-by", "plano-de-execucao", "cloud-run"],
  },
  "azure-app-service": {
    slug: "azure-app-service",
    title: "Azure App Service",
    domain: "infraestrutura-devops",
    track: "azure",
    aliases: ["App Service", "Azure Web Apps", "PaaS"],
    keywords: ["hospedagem", "slot", "plano", "deploy", "site"],
    summary: "Plataforma gerenciada do Azure para hospedar sites e APIs.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Slot de teste", detail: "Recebe a versão nova." },
        { title: "Troca", detail: "O tráfego passa para a versão aquecida." },
        { title: "Produção", detail: "A anterior fica pronta para voltar." },
      ],
    },
    visualCaption: "Slots permitem publicar e desfazer sem interromper o acesso.",
    whatItIs: ["O App Service hospeda aplicações em linguagens como .NET, Node.js, Python e Java, ou em contêineres. É uma plataforma como serviço: você entrega o código, e o Azure cuida das máquinas e do sistema."],
    problem: ["Administrar máquinas virtuais envolve atualizar o sistema, configurar o servidor web e renovar certificados. A plataforma assume essas tarefas."],
    howItWorks: [
      "Um plano do App Service define região, tamanho e quantidade de máquinas.",
      "Uma ou mais aplicações rodam no mesmo plano e dividem seus recursos.",
      "Configurações são entregues como variáveis de ambiente.",
      "Slots de implantação, em planos compatíveis, permitem trocar versões.",
    ],
    whenToUse: ["Sites e APIs com tráfego contínuo.", "Equipes que já usam Azure e querem pouca administração."],
    limitations: ["O plano é cobrado mesmo sem tráfego.", "Aplicações no mesmo plano disputam memória e CPU.", "Há menos controle do que em uma máquina virtual ou no Kubernetes."],
    example: {
      intro: "Publique a pasta atual, com uma aplicação Node.js, usando a CLI do Azure.",
      samples: [{ language: "Bash", code: `az login

az webapp up \\
  --name codex-exemplo \\
  --runtime "NODE:22-lts" \\
  --location brazilsouth \\
  --sku B1` }],
      result: "A aplicação fica disponível em https://codex-exemplo.azurewebsites.net",
      explanation: "O comando cria o grupo de recursos e o plano, se preciso, e envia o código. O nome precisa ser único no Azure. `az webapp list-runtimes` mostra as versões aceitas.",
    },
    commonMistake: {
      title: "Guardar uploads no disco da aplicação",
      description: "Isso prende a aplicação ao armazenamento do App Service e complica escalar ou migrar. Envie arquivos ao Azure Blob Storage e guarde só o endereço.",
    },
    related: ["cloud-run", "microsoft-entra-id", "variaveis-de-ambiente"],
  },
  "microsoft-entra-id": {
    slug: "microsoft-entra-id",
    title: "Microsoft Entra ID",
    domain: "infraestrutura-devops",
    track: "azure",
    aliases: ["Entra ID", "Azure Active Directory", "Azure AD", "Identidade gerenciada"],
    keywords: ["login", "autenticação", "RBAC", "OAuth", "OpenID Connect", "permissão"],
    summary: "Serviço de identidade da Microsoft que autentica pessoas e aplicações.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Aplicação", detail: "Pede um token com sua identidade gerenciada." },
        { title: "Entra ID", detail: "Autentica e emite o token." },
        { title: "Recurso", detail: "Valida o token e verifica a permissão." },
      ],
    },
    visualCaption: "Nenhuma senha fica guardada na aplicação.",
    whatItIs: ["O Microsoft Entra ID, antes chamado Azure Active Directory, guarda identidades e emite tokens de acesso. É usado no login de funcionários, em aplicações e nos recursos do Azure."],
    problem: ["Se cada sistema guarda as próprias senhas, a saída de uma pessoa exige removê-la de todos. Uma identidade central permite login único, segundo fator e revogação em um só lugar."],
    howItWorks: [
      "Um tenant reúne usuários, grupos e aplicações de uma organização.",
      "Aplicações usam padrões como OpenID Connect e OAuth 2.0.",
      "Uma identidade gerenciada permite que um recurso do Azure obtenha tokens sem segredo.",
      "O RBAC do Azure define o que cada identidade pode fazer nos recursos.",
    ],
    whenToUse: ["Login corporativo em sistemas internos.", "Acesso de aplicações a bancos, armazenamento e cofres no Azure."],
    limitations: ["Autenticar não é autorizar. A sua aplicação ainda decide o que cada pessoa pode fazer.", "Alguns recursos de segurança dependem da licença.", "Mudanças de permissão podem demorar alguns minutos para valer."],
    example: {
      intro: "Dê a uma aplicação permissão para ler arquivos, sem criar senha.",
      samples: [{ language: "Bash", code: `ID=$(az webapp identity assign \\
  --name codex-exemplo \\
  --resource-group codex \\
  --query principalId --output tsv)

ESCOPO=$(az storage account show \\
  --name codexarquivos \\
  --resource-group codex \\
  --query id --output tsv)

az role assignment create \\
  --assignee-object-id "$ID" \\
  --assignee-principal-type ServicePrincipal \\
  --role "Storage Blob Data Reader" \\
  --scope "$ESCOPO"` }],
      result: "A aplicação pode ler os blobs de codexarquivos.\nTentar gravar resulta em acesso negado.",
      explanation: "O primeiro comando cria a identidade, e o último associa a ela um papel restrito a uma conta de armazenamento.",
    },
    commonMistake: {
      title: "Criar segredos onde há identidade gerenciada",
      description: "Um segredo vence, pode vazar e precisa ser trocado. Se a aplicação roda no Azure e o destino aceita tokens do Entra ID, use a identidade gerenciada.",
    },
    related: ["iam-na-aws", "azure-app-service", "variaveis-de-ambiente"],
  },
} satisfies ConceptMap;
