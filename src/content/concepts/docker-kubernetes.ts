import type { ConceptMap } from "../types";

export const dockerKubernetes = {
  "camadas-de-imagem": {
    slug: "camadas-de-imagem",
    title: "Camadas de imagem",
    domain: "infraestrutura-devops",
    track: "docker",
    aliases: ["Multi-stage build", "Docker layers", "Imagem Docker"],
    keywords: ["Dockerfile", "cache", "tamanho", "build", "estágio"],
    summary: "Uma imagem é formada por camadas reaproveitáveis, e a ordem delas afeta tempo e tamanho.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Estágio de build", detail: "Instala tudo e compila." },
        { title: "Cópia", detail: "Leva só o resultado compilado." },
        { title: "Imagem final", detail: "Sem compilador nem código-fonte." },
      ],
    },
    visualCaption: "O que fica em um estágio descartado não entra na imagem publicada.",
    whatItIs: ["Cada instrução que altera arquivos em um `Dockerfile` cria uma camada somente leitura. Imagens diferentes podem compartilhar as mesmas camadas."],
    problem: ["Reconstruir tudo a cada mudança é lento, e uma imagem com ferramentas de compilação é maior e expõe mais programas a falhas. Camadas e estágios tratam os dois pontos."],
    howItWorks: [
      "O Docker compara cada instrução com o cache e reaproveita o que não mudou.",
      "Quando uma camada muda, todas as seguintes são refeitas.",
      "Cada `FROM` inicia um estágio novo.",
      "`COPY --from` leva arquivos de um estágio a outro.",
    ],
    whenToUse: ["Linguagens com etapa de compilação.", "Projetos em que instalar dependências é demorado."],
    limitations: ["Apagar um arquivo em uma camada posterior não reduz a imagem: ele continua na anterior.", "Imagens mínimas podem não ter ferramentas de diagnóstico."],
    example: {
      intro: "Compile um projeto TypeScript e publique apenas o JavaScript gerado.",
      samples: [{ language: "Dockerfile", code: `FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:24-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
USER node
CMD ["node", "dist/index.js"]` }],
      result: "A imagem final contém dist/ e as dependências de produção.\nO TypeScript e o código-fonte ficam fora dela.",
      explanation: "Mudar só o código mantém em cache a instalação das dependências, porque os arquivos `package*.json` são copiados antes.",
    },
    commonMistake: {
      title: "Copiar um segredo e apagá-lo depois",
      description: "O arquivo permanece na camada em que foi copiado e pode ser extraído da imagem. Use os segredos de build do Docker (`RUN --mount=type=secret`).",
      sample: { language: "Dockerfile", code: `COPY .npmrc ./
RUN npm ci
RUN rm .npmrc  # continua na camada anterior` },
    },
    related: ["conteineres", "docker-compose", "cache"],
  },
  "docker-compose": {
    slug: "docker-compose",
    title: "Docker Compose",
    domain: "infraestrutura-devops",
    track: "docker",
    aliases: ["Compose", "compose.yaml"],
    keywords: ["YAML", "serviços", "volume", "rede", "desenvolvimento"],
    summary: "Descreve vários contêineres em um arquivo e os inicia com um único comando.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "compose.yaml", detail: "Define `api` e `banco`." },
        { title: "docker compose up", detail: "Cria rede, volume e contêineres." },
        { title: "Aplicação", detail: "A API acessa o banco pelo nome `banco`." },
      ],
    },
    visualCaption: "O nome do serviço funciona como endereço dentro da rede do projeto.",
    whatItIs: ["O Compose lê um arquivo YAML com os serviços, redes e volumes de uma aplicação e cuida de criá-los juntos."],
    problem: ["Iniciar API, banco e cache à mão exige vários comandos longos, na ordem certa. O arquivo registra essa configuração, e qualquer pessoa da equipe a reproduz."],
    howItWorks: [
      "Cada item em `services` vira um ou mais contêineres.",
      "O Compose cria uma rede em que os serviços se encontram pelo nome.",
      "Volumes nomeados guardam dados fora do ciclo de vida do contêiner.",
      "`depends_on` com `service_healthy` espera a verificação de saúde passar.",
    ],
    whenToUse: ["Ambiente de desenvolvimento local.", "Testes de integração com banco real.", "Aplicações pequenas em uma única máquina."],
    limitations: ["Trabalha em uma máquina. Para várias, use um orquestrador.", "`depends_on` simples espera o contêiner iniciar, não o serviço estar pronto."],
    example: {
      intro: "Uma API que espera o PostgreSQL ficar pronto.",
      samples: [{ language: "YAML", code: `services:
  api:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgres://app:local@banco:5432/app
    depends_on:
      banco:
        condition: service_healthy

  banco:
    image: postgres:17
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: local
      POSTGRES_DB: app
    volumes:
      - dados:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app"]
      interval: 5s
      retries: 10

volumes:
  dados:` }],
      result: "docker compose up\nO banco inicia, passa na verificação de saúde, e então a API inicia.",
      explanation: "Os dados sobrevivem a `docker compose down`, pois ficam no volume `dados`. A senha serve apenas para uso local.",
    },
    commonMistake: {
      title: "Usar localhost entre contêineres",
      description: "Dentro de um contêiner, `localhost` é ele mesmo. A API deve acessar o banco por `banco`, o nome do serviço.",
    },
    related: ["conteineres", "camadas-de-imagem", "variaveis-de-ambiente"],
  },
  "pods-e-deployments": {
    slug: "pods-e-deployments",
    title: "Pods e Deployments",
    domain: "infraestrutura-devops",
    track: "kubernetes",
    aliases: ["Pod", "Deployment", "ReplicaSet"],
    keywords: ["orquestração", "réplicas", "atualização gradual", "readiness", "kubectl"],
    summary: "Pod é a menor unidade executada pelo Kubernetes. Deployment mantém a quantidade desejada de pods.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Estado desejado", detail: "Três réplicas da versão 2." },
        { title: "Controlador", detail: "Compara com o que está rodando." },
        { title: "Ação", detail: "Cria ou remove pods até coincidir." },
      ],
    },
    visualCaption: "Você declara o resultado. O Kubernetes trabalha para mantê-lo.",
    whatItIs: ["Um pod reúne um ou mais contêineres que compartilham rede e podem compartilhar volumes. Um Deployment descreve o modelo do pod e o número de réplicas, e cuida das atualizações."],
    problem: ["Se um processo cai de madrugada, alguém teria que reiniciá-lo. Publicar uma versão nova parando tudo causaria indisponibilidade. O Deployment automatiza as duas tarefas."],
    howItWorks: [
      "Você envia um arquivo com o estado desejado.",
      "O Deployment cria um ReplicaSet, que cria os pods.",
      "Se um pod some, outro é criado no lugar.",
      "Em uma atualização, pods novos substituem os antigos aos poucos, conforme ficam prontos.",
    ],
    whenToUse: ["Serviços sem estado, como APIs e sites.", "Aplicações que precisam de várias réplicas e de volta rápida à versão anterior."],
    limitations: ["Pods são descartáveis e mudam de IP. Use um Service para acessá-los.", "Bancos e outros sistemas com estado pedem StatefulSet ou um serviço gerenciado.", "Para uma aplicação pequena, a operação de um cluster pode custar mais do que resolve."],
    example: {
      intro: "Três réplicas de um servidor web, com verificação de prontidão.",
      samples: [{ language: "YAML", code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: site
spec:
  replicas: 3
  selector:
    matchLabels:
      app: site
  template:
    metadata:
      labels:
        app: site
    spec:
      containers:
        - name: site
          image: nginx:1.28
          ports:
            - containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: 80` }],
      result: "kubectl apply -f site.yaml\ndeployment.apps/site created",
      explanation: "Um pod só recebe tráfego depois de passar na `readinessProbe`. Se você apagar um deles, o Kubernetes cria outro.",
    },
    commonMistake: {
      title: "Publicar com a etiqueta latest",
      description: "Com `latest`, não dá para saber qual versão está em cada pod nem voltar com segurança à anterior. Use uma etiqueta imutável, como o número da versão ou o hash do commit.",
    },
    related: ["services-no-kubernetes", "conteineres", "cloud-run"],
  },
  "services-no-kubernetes": {
    slug: "services-no-kubernetes",
    title: "Services no Kubernetes",
    domain: "infraestrutura-devops",
    track: "kubernetes",
    aliases: ["ClusterIP", "LoadBalancer", "Service Kubernetes"],
    keywords: ["rede", "DNS", "balanceamento", "Ingress", "seletor"],
    summary: "Endereço estável que distribui o tráfego entre os pods de uma aplicação.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Cliente", detail: "Chama `http://site`." },
        { title: "Service", detail: "Nome e IP que não mudam." },
        { title: "Pods prontos", detail: "Escolhidos pela etiqueta `app: site`." },
      ],
    },
    visualCaption: "Os pods podem ser trocados sem que o cliente perceba.",
    whatItIs: ["Um Service dá nome e IP virtual fixos a um conjunto de pods, selecionado por etiquetas. O tipo define o alcance: `ClusterIP` é interno, `NodePort` abre uma porta nos nós e `LoadBalancer` pede um balanceador externo."],
    problem: ["Pods são criados e removidos o tempo todo, cada um com outro IP. Quem consome a aplicação precisa de um endereço que não mude."],
    howItWorks: [
      "O seletor do Service busca pods pelas etiquetas.",
      "Os que estão prontos entram na lista de destinos.",
      "O DNS interno do cluster associa o nome do Service ao IP virtual.",
      "O tráfego é distribuído entre os destinos.",
    ],
    whenToUse: ["Comunicação entre aplicações no cluster, com `ClusterIP`.", "Exposição externa, em geral com Ingress ou Gateway API à frente."],
    limitations: ["A distribuição é por conexão. Conexões longas, como as de HTTP/2, podem concentrar carga em um pod.", "`LoadBalancer` depende do provedor de nuvem e costuma ter custo por serviço.", "Um Service não cifra o tráfego nem autentica quem chama."],
    example: {
      intro: "Um endereço interno para os pods com a etiqueta `app: site`.",
      samples: [{ language: "YAML", code: `apiVersion: v1
kind: Service
metadata:
  name: site
spec:
  selector:
    app: site
  ports:
    - port: 80
      targetPort: 80` }],
      result: "kubectl apply -f service.yaml\nservice/site created",
      explanation: "No mesmo namespace, outros pods acessam `http://site`. Sem `type`, o Service é `ClusterIP`.",
    },
    commonMistake: {
      title: "Errar a etiqueta do seletor",
      description: "Se o seletor não corresponde às etiquetas dos pods, o Service é criado sem destinos e as conexões falham. Confira com `kubectl get endpointslices`.",
    },
    related: ["pods-e-deployments", "api-gateway", "http"],
  },
} satisfies ConceptMap;
