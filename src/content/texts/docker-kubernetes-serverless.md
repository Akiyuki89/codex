## Docker — empacotar

> [!definicao]
>
> Um **contêiner** executa a aplicação a partir de uma imagem que já traz o runtime e as dependências. É a resposta para o “na minha máquina funciona”.

Uma máquina virtual carrega um sistema operacional completo. O contêiner **compartilha o kernel** do host e isola só o processo. Por isso é leve e sobe rápido.

### Um Dockerfile de produção

```dockerfile Dockerfile
# Etapa 1: build
FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

# Etapa 2: execução
FROM node:24-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
USER node
EXPOSE 3000
CMD ["node", "dist/main.js"]
```

- **`package*.json` antes do código:** aproveita o cache. As dependências só são reinstaladas quando mudam.
- **`npm ci`:** instala exatamente o que está no lockfile.
- **Duas etapas:** as ferramentas de build não vão para a imagem final.
- **`USER node`:** a aplicação não roda como root.

Complete com um `.dockerignore`, deixando de fora `node_modules`, `.git`, `dist` e `.env`.

> [!atencao] O sinal de desligar
>
> Ao parar o contêiner, o Docker envia `SIGTERM` e, depois de 10 segundos, mata o processo. Como o Node é o **processo 1**, ele só reage se o seu código **tratar** o sinal: `process.on("SIGTERM", ...)`. Sem isso, toda parada espera o tempo inteiro e corta as requisições. Evite também `CMD npm start`, que coloca o npm no meio do caminho.

---

## Kubernetes — orquestrar

O Docker entrega **um** contêiner. O Kubernetes cuida de muitos: reinicia os que caem, cria cópias e atualiza sem parar o serviço.

- **Pod:** a menor unidade. Um ou mais contêineres que dividem a rede.
- **Deployment:** quantas cópias existem e como atualizá-las.
- **Service:** um endereço fixo que distribui entre os pods.
- **Ingress:** a entrada HTTP vinda de fora.
- **ConfigMap e Secret:** configurações e segredos.
- **HPA:** aumenta ou diminui as cópias conforme a carga.

```yaml deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 3
  selector:
    matchLabels: { app: api }
  template:
    metadata:
      labels: { app: api }
    spec:
      terminationGracePeriodSeconds: 30
      containers:
        - name: api
          image: registry.exemplo.com/api:1.0.0
          ports: [{ containerPort: 3000 }]
          resources:
            requests: { cpu: "250m", memory: "256Mi" }
            limits: { memory: "512Mi" }
          readinessProbe: # pronto para receber tráfego?
            httpGet: { path: /health/ready, port: 3000 }
          livenessProbe: # travou e precisa reiniciar?
            httpGet: { path: /health/live, port: 3000 }
```

A **readiness** pode verificar as dependências. A **liveness**, não: se ela testar o banco e ele cair, o Kubernetes reinicia todos os pods à toa.

> [!sim] Um processo Node por contêiner
>
> Nada de `cluster` nem PM2 lá dentro. Quem multiplica é o Kubernetes.

> [!atencao] Memória e o OOMKilled
>
> Se o processo passa do limite do contêiner, é morto na hora, sem mensagem de erro no log. O Node ajusta o heap ao limite sozinho e, em testes com 512 MB, usou cerca de metade. Se precisar de mais, defina `--max-old-space-size`, mas deixe folga: Buffers e outras áreas ficam **fora** do heap.

---

## Serverless — só a função

No outro extremo, você envia só o código. O provedor cria a capacidade, escala, inclusive até **zero**, e cobra pelo uso.

> [!sim] Vantagens
>
> Nenhum servidor para cuidar, picos absorvidos automaticamente e custo baixo com tráfego irregular.

> [!nao] Desvantagens
>
> **Cold start** (a primeira chamada é mais lenta), limites de tempo e de tamanho, nenhum estado entre execuções, dependência do provedor e custo alto quando o volume é grande **e constante**.

## Como decidir

```ramos
Como é a carga?
Constante e sempre ligada: contêineres no Kubernetes ou ECS
Irregular, por evento: serverless
Poucos serviços e equipe pequena: contêiner em um serviço gerenciado
```

Quase toda arquitetura mistura os dois: contêineres para a API principal e funções para webhooks, tarefas agendadas e processamento de arquivos. O Docker aparece em ambos, porque a Lambda também aceita imagens de contêiner.

O Kubernetes cobra caro em complexidade. Ele compensa com muitos serviços e uma equipe para operá-lo. Mesmo assim, prefira uma versão gerenciada: EKS, AKS ou GKE.

O próximo tópico trata das [funções na AWS e no Azure](/conceitos/aws-lambda-e-azure-functions).
