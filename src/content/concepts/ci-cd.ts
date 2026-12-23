import type { ConceptMap } from "../types";

export const ciCd = {
  "integracao-e-entrega-continuas": {
    slug: "integracao-e-entrega-continuas",
    title: "Integração e entrega contínuas",
    domain: "ci-cd",
    aliases: ["Integração contínua", "Entrega contínua", "Continuous integration", "Continuous delivery", "Pipeline de CI"],
    keywords: ["CI", "CD", "pipeline", "deploy", "automação", "testes"],
    summary: "Cada mudança é integrada, testada e preparada para publicação por um processo automático.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "Integração contínua (CI)", items: ["Integra mudanças pequenas com frequência", "Compila e testa cada uma", "Responde: funciona junto com o resto?"] },
        { title: "Entrega contínua (CD)", items: ["Gera um pacote pronto para publicar", "Leva o mesmo pacote de um ambiente a outro", "Responde: dá para publicar agora?"] },
      ],
    },
    visualCaption: "CD também pode significar implantação contínua, em que a publicação dispensa aprovação manual.",
    whatItIs: ["CI é a prática de integrar o trabalho de todos com frequência e verificar cada integração de forma automática. CD mantém o resultado sempre pronto para ser publicado."],
    problem: ["Quando a integração e a publicação são raras, cada uma junta muitas mudanças. Fica difícil saber qual causou a falha, e o processo manual varia conforme quem o executa."],
    howItWorks: [
      "Um envio ao repositório dispara o pipeline.",
      "As etapas rápidas vêm antes, para a falha aparecer cedo.",
      "Uma etapa que falha impede as que dependem dela.",
      "O pacote aprovado é guardado e publicado sem ser recompilado.",
    ],
    whenToUse: ["Qualquer projeto com testes automatizados e mais de uma pessoa.", "Sistemas publicados com frequência."],
    limitations: ["O pipeline só encontra o que os testes verificam.", "Testes lentos ou instáveis levam as pessoas a ignorar as falhas.", "A automação tem acesso à produção. Proteja-a como tal."],
    example: {
      intro: "Um pipeline mínimo: as etapas rodam em ordem e param na primeira falha.",
      samples: [{ language: "TypeScript", code: `type Etapa = { nome: string; executar: () => boolean };

function rodarPipeline(etapas: Etapa[]): boolean {
  let falhou = false;
  for (const { nome, executar } of etapas) {
    if (falhou) {
      console.log(\`\${nome}: ignorada\`);
      continue;
    }
    falhou = !executar();
    console.log(\`\${nome}: \${falhou ? "falhou" : "ok"}\`);
  }
  return !falhou;
}

const publicado = rodarPipeline([
  { nome: "lint", executar: () => true },
  { nome: "testes", executar: () => 2 + 2 === 5 },
  { nome: "publicação", executar: () => true },
]);
console.log(publicado ? "versão no ar" : "nada foi publicado");` }],
      result: "lint: ok\ntestes: falhou\npublicação: ignorada\nnada foi publicado",
      explanation: "O teste com defeito barrou a publicação. Ferramentas reais fazem o mesmo e ainda executam em paralelo as etapas independentes.",
    },
    commonMistake: {
      title: "Recompilar para cada ambiente",
      description: "Se homologação e produção recebem pacotes diferentes, o que foi testado não é o que foi publicado. Gere um pacote só e mude apenas a configuração.",
    },
    related: ["workflow-do-github-actions", "gitops", "pull-requests"],
  },
  "workflow-do-github-actions": {
    slug: "workflow-do-github-actions",
    title: "Workflow do GitHub Actions",
    domain: "ci-cd",
    track: "github-actions",
    aliases: ["Workflow", "Job", "Runner"],
    keywords: ["YAML", "steps", "actions/checkout", "matrix", "gatilho", "on push"],
    summary: "Um arquivo YAML que descreve quando a automação roda e quais jobs ela executa.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Evento", detail: "Um push ou pull request." },
        { title: "Jobs", detail: "Rodam em máquinas separadas, em paralelo." },
        { title: "Steps", detail: "Rodam em ordem, na mesma máquina." },
      ],
    },
    visualCaption: "`needs` cria dependência entre jobs. Sem ele, todos começam juntos.",
    whatItIs: ["Workflow é um processo definido em `.github/workflows/`. Ele tem gatilhos, jobs e steps, e cada job roda em um runner, uma máquina do GitHub ou sua."],
    problem: ["Depender de alguém rodar os testes antes de enviar o código não funciona sempre. O workflow roda em toda mudança, em um ambiente limpo e igual para todos."],
    howItWorks: [
      "`on` define os eventos que iniciam o workflow.",
      "Cada job recebe uma máquina limpa, sem os arquivos dos outros jobs.",
      "Um step executa um comando (`run`) ou uma action pronta (`uses`).",
      "`permissions` limita o que o `GITHUB_TOKEN` pode fazer.",
    ],
    whenToUse: ["Testar pull requests de projetos no GitHub.", "Gerar pacotes, publicar versões e rodar tarefas agendadas."],
    limitations: ["Jobs não compartilham disco. Passe arquivos por artefatos.", "Minutos e armazenamento têm cota em repositórios privados.", "Uma action de terceiros roda com acesso ao job. Fixe a versão pelo hash do commit nas que você não controla."],
    example: {
      intro: "Salve como `.github/workflows/ci.yml` em um projeto Node.js.",
      samples: [{ language: "YAML", code: `name: CI

on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  testes:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm test

  build:
    needs: testes
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run build` }],
      result: "Em cada pull request e em cada push para main, o job testes roda.\nO job build só começa se testes passar.",
      explanation: "O `checkout` e o `npm ci` se repetem porque cada job começa em uma máquina limpa.",
    },
    commonMistake: {
      title: "Esquecer o checkout",
      description: "O runner não traz o código do repositório. Sem `actions/checkout`, o `npm ci` falha por não encontrar o `package-lock.json`.",
    },
    related: ["segredos-no-github-actions", "integracao-e-entrega-continuas", "pull-requests"],
  },
  "segredos-no-github-actions": {
    slug: "segredos-no-github-actions",
    title: "Segredos no GitHub Actions",
    domain: "ci-cd",
    track: "github-actions",
    aliases: ["Secrets", "GITHUB_TOKEN", "Segredos de CI"],
    keywords: ["credencial", "token", "OIDC", "environment", "fork", "segurança"],
    summary: "Valores cifrados que o workflow recebe durante a execução, sem ficarem no repositório.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Cadastro", detail: "O valor é cifrado no GitHub." },
        { title: "Execução", detail: "O step recebe o segredo que declarou." },
        { title: "Log", detail: "O valor aparece como `***`." },
      ],
    },
    visualCaption: "Entregue o segredo só ao step que precisa dele, não ao workflow inteiro.",
    whatItIs: ["Segredos são variáveis cifradas, cadastradas na organização, no repositório ou em um ambiente. O workflow os lê pelo contexto `secrets`."],
    problem: ["Publicar um pacote ou acessar a nuvem exige credenciais. Escritas no YAML, elas ficariam visíveis para quem lê o repositório e guardadas no histórico."],
    howItWorks: [
      "Você cadastra o segredo nas configurações ou com `gh secret set`.",
      "O step o recebe por `env` ou por `with`.",
      "O GitHub mascara o valor nos logs.",
      "Um ambiente pode exigir aprovação antes de liberar seus segredos.",
    ],
    whenToUse: ["Tokens de publicação e chaves de serviços externos.", "Quando não há OIDC, que troca a chave fixa por uma credencial temporária."],
    limitations: ["Workflows iniciados por um fork não recebem os segredos, exceto o `GITHUB_TOKEN`.", "A máscara procura o valor exato. Um segredo transformado, como em base64, pode aparecer no log.", "Quem pode alterar o workflow consegue usar os segredos do repositório."],
    example: {
      intro: "Publique um aviso usando um token entregue a um único step.",
      samples: [{ language: "YAML", code: `name: Aviso

on:
  release:
    types: [published]

permissions: {}

jobs:
  avisar:
    runs-on: ubuntu-latest
    environment: producao
    steps:
      - name: Avisa a equipe
        env:
          TOKEN: \${{ secrets.AVISOS_TOKEN }}
          VERSAO: \${{ github.event.release.tag_name }}
        run: |
          curl --fail https://avisos.exemplo.com/mensagens \\
            -H "Authorization: Bearer $TOKEN" \\
            --data-urlencode "texto=Versão $VERSAO publicada"` }],
      result: "O serviço recebe a mensagem com a versão publicada.\nNo log, o token aparece como ***.",
      explanation: "`permissions: {}` retira do `GITHUB_TOKEN` as permissões que este job não usa.",
    },
    commonMistake: {
      title: "Colocar texto de terceiros dentro do comando",
      description: "A expressão é substituída antes de o shell rodar. Um título de PR com comandos seria executado, com acesso aos segredos do step. Passe o valor por `env`.",
      sample: { language: "YAML", code: `# Vulnerável: o título vira parte do script
- run: echo "\${{ github.event.pull_request.title }}"

# Seguro: o shell recebe apenas um valor
- env:
    TITULO: \${{ github.event.pull_request.title }}
  run: echo "$TITULO"` },
    },
    related: ["workflow-do-github-actions", "variaveis-de-ambiente", "iam-na-aws"],
  },
  gitops: {
    slug: "gitops",
    title: "GitOps",
    domain: "ci-cd",
    track: "argocd",
    aliases: ["Git como fonte da verdade", "Entrega por Git"],
    keywords: ["Kubernetes", "manifesto", "reconciliação", "declarativo", "Flux", "rollback"],
    summary: "O Git descreve como o ambiente deve estar, e um agente cuida de deixá-lo assim.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "Pipeline que empurra", items: ["O CI executa o deploy", "O CI guarda credenciais do cluster", "Mudanças manuais passam despercebidas"] },
        { title: "GitOps, agente que puxa", items: ["O CI só altera o repositório", "O agente roda dentro do cluster", "Diferenças são detectadas"] },
      ],
    },
    visualCaption: "No GitOps, a credencial do cluster não precisa sair dele.",
    whatItIs: ["GitOps é um modelo de operação em que o estado desejado do sistema fica versionado e um agente compara, o tempo todo, esse estado com o real. O Argo CD é um agente desse tipo para Kubernetes."],
    problem: ["Com comandos manuais, ninguém sabe ao certo o que está rodando nem quem mudou. Com GitOps, o histórico do Git responde às duas perguntas."],
    howItWorks: [
      "Os manifestos ficam em um repositório, em geral separado do código.",
      "Uma mudança entra por pull request, com revisão.",
      "O agente percebe o commit e aplica a diferença.",
      "Para voltar atrás, reverta o commit.",
    ],
    whenToUse: ["Aplicações em Kubernetes com vários ambientes.", "Equipes que precisam de auditoria do que foi publicado."],
    limitations: ["Segredos não podem ir em texto puro para o Git. Use uma ferramenta própria.", "Reverter o manifesto não desfaz uma migração de banco.", "Para um serviço único e simples, pode ser estrutura demais."],
    example: {
      intro: "Publique a versão 1.5.0 e volte à anterior usando só o Git.",
      samples: [{ language: "Bash", code: `git init -q -b main ambientes && cd ambientes
echo "image: loja/api:1.4.0" > api.yaml
git add . && git commit -qm "API 1.4.0"

echo "image: loja/api:1.5.0" > api.yaml
git commit -qam "API 1.5.0"
cat api.yaml

git revert --no-edit HEAD > /dev/null
cat api.yaml
git log --format=%s` }],
      result: "image: loja/api:1.5.0\nimage: loja/api:1.4.0\nRevert \"API 1.5.0\"\nAPI 1.5.0\nAPI 1.4.0",
      explanation: "O histórico guarda a publicação e a volta. Em um ambiente real, `api.yaml` seria um manifesto completo, e o agente aplicaria cada commit.",
    },
    commonMistake: {
      title: "Corrigir direto no cluster",
      description: "Uma mudança com `kubectl edit` não está no Git. O agente pode desfazê-la, ou ela some na próxima publicação. Faça a correção no repositório.",
    },
    related: ["sincronizacao-no-argo-cd", "pods-e-deployments", "infraestrutura-como-codigo"],
  },
  "sincronizacao-no-argo-cd": {
    slug: "sincronizacao-no-argo-cd",
    title: "Sincronização no Argo CD",
    domain: "ci-cd",
    track: "argocd",
    aliases: ["Sync", "Self-heal", "Application do Argo CD", "OutOfSync"],
    keywords: ["prune", "selfHeal", "automated", "Kubernetes", "manifesto", "deriva"],
    summary: "O processo que compara o Git com o cluster e aplica a diferença.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Comparar", detail: "Manifestos do Git e recursos do cluster." },
        { title: "OutOfSync", detail: "Há alguma diferença." },
        { title: "Sincronizar", detail: "Aplica o que está no Git." },
      ],
    },
    visualCaption: "Sem sincronização automática, o Argo CD mostra a diferença e espera uma ação.",
    whatItIs: ["No Argo CD, um recurso `Application` liga uma pasta de um repositório a um namespace do cluster. Sincronizar é tornar o segundo igual ao primeiro."],
    problem: ["O cluster se afasta do que foi planejado por edições manuais ou publicações incompletas. A comparação constante mostra essa deriva e, se você quiser, a corrige."],
    howItWorks: [
      "O Argo CD consulta o repositório de tempos em tempos ou é avisado por webhook.",
      "`automated` aplica novas versões sem intervenção.",
      "`prune` remove do cluster o que saiu do Git.",
      "`selfHeal` desfaz mudanças feitas direto no cluster.",
    ],
    whenToUse: ["Ambientes de teste, com tudo automático.", "Produção, com sincronização automática ou manual conforme o controle exigido."],
    limitations: ["`prune` e `selfHeal` vêm desligados por segurança.", "Sincronizado não quer dizer saudável. Observe também o estado de saúde.", "Campos alterados por outros controladores, como `replicas` com escalonamento automático, geram diferenças constantes se estiverem no Git."],
    example: {
      intro: "Mantenha o namespace `loja` igual à pasta `producao` do repositório.",
      samples: [{ language: "YAML", code: `apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: loja
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/exemplo/ambientes.git
    targetRevision: main
    path: producao
  destination:
    server: https://kubernetes.default.svc
    namespace: loja
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true` }],
      result: "Um commit em producao/ é aplicado ao cluster.\nUma edição manual em um recurso dessa pasta é desfeita.",
      explanation: "O endereço em `server` é o do próprio cluster em que o Argo CD está instalado.",
    },
    commonMistake: {
      title: "Ligar `prune` sem conferir o que será removido",
      description: "Mover ou renomear uma pasta pode fazer recursos sumirem do caminho observado, e eles são apagados. Veja a diferença antes com `argocd app diff`.",
    },
    related: ["gitops", "pods-e-deployments", "services-no-kubernetes"],
  },
} satisfies ConceptMap;
