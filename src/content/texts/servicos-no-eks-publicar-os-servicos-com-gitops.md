> [!definicao]
>
> Um serviço bem publicado no Kubernetes precisa de umas sete peças: Deployment, Service, escala, proteção, rede, conta e, às vezes, entrada pela internet. Escrever isso doze vezes dá doze versões diferentes. O **molde** escreve uma vez, e cada time preenche as lacunas.

> [!analogia] O formulário do cartório
>
> Ninguém redige uma certidão do zero. Há um **formulário** com campos. Se a data está em branco, o atendente devolve na hora, antes de carimbar. E todas as certidões saem com os mesmos itens de segurança, sem ninguém precisar lembrar deles.

```animacao
formulario-do-cartorio-aws
```

## O que o time escreve

```yaml servicos/pedidos/producao.yaml
nome: pedidos
imagem: 123456789012.dkr.ecr.sa-east-1.amazonaws.com/quitanda/pedidos
versao: "1.4.0"
minimo: 3
maximo: 20
cpu: 500m
memoria: 512Mi
endereco: pedidos.quitanda.example
redesDoBalanceador: [10.20.0.0/22]
```

```yaml servicos/estoque/producao.yaml
nome: estoque
imagem: 123456789012.dkr.ecr.sa-east-1.amazonaws.com/quitanda/estoque
versao: "2.0.3"
memoria: 256Mi
chamadoPor: [pedidos]
```

Cinco linhas bastam para o estoque. O resto vem dos valores comuns:

```yaml carta/values.yaml
porta: 8080
saude: /vivo
pronto: /pronto
minimo: 2
maximo: 10
cpu: 250m
memoria: 256Mi
chamadoPor: [] # serviços que podem falar com este
endereco: ""   # vazio: sem entrada pela internet
```

```text o que sai do molde, com helm template
pedidos: Deployment HorizontalPodAutoscaler Ingress NetworkPolicy PodDisruptionBudget Service ServiceAccount
estoque: Deployment HorizontalPodAutoscaler NetworkPolicy PodDisruptionBudget Service ServiceAccount
```

## O que o molde garante

```yaml carta/templates/servico.yaml, o contêiner
      containers:
        - name: app
          image: "{{ .Values.imagem }}:{{ .Values.versao }}"
          ports: [{ containerPort: {{ .Values.porta }} }]
          resources:
            requests: { cpu: {{ .Values.cpu }}, memory: {{ .Values.memoria }} }
            limits: { memory: {{ .Values.memoria }} }
          readinessProbe:
            httpGet: { path: {{ .Values.pronto }}, port: {{ .Values.porta }} }
            periodSeconds: 5
          livenessProbe:
            httpGet: { path: {{ .Values.saude }}, port: {{ .Values.porta }} }
            periodSeconds: 10
            failureThreshold: 6
          lifecycle: { preStop: { sleep: { seconds: 15 } } }
          securityContext: { allowPrivilegeEscalation: false, readOnlyRootFilesystem: true, capabilities: { drop: [ALL] } }
```

Cada linha conta a história de um acidente:

| Linha | O acidente |
|---|---|
| `limits: memory` | um serviço comeu a memória e derrubou os vizinhos |
| `readinessProbe` | clientes caíam em cópias que ainda estavam ligando |
| `failureThreshold: 6` no `livenessProbe` | uma lentidão de dez segundos reiniciava todas as cópias juntas |
| `preStop: sleep 15` | erros 502 a cada publicação, porque o balanceador ainda mandava gente |
| `readOnlyRootFilesystem` | um invasor gravou um programa dentro do contêiner |

Não há limite de CPU, e é de propósito: limitar CPU deixa o serviço lento mesmo com a máquina folgada. O pedido (`requests`) já garante a parte de cada um. Com a memória é diferente, porque ela não se divide no tempo.

## O que o molde recusa

```json carta/values.schema.json
  "properties": {
    "nome": { "type": "string", "pattern": "^[a-z][a-z0-9-]{1,30}$" },
    "imagem": { "type": "string", "pattern": "^[0-9]{12}\\.dkr\\.ecr\\." },
    "versao": { "type": "string", "pattern": "^[0-9]+\\.[0-9]+\\.[0-9]+$" },
    "minimo": { "type": "integer", "minimum": 2 }
  }
}
```

Alguém tenta publicar `latest` com uma cópia só:

```text helm template
Error: values don't meet the specifications of the schema(s) in the following chart(s):
servico:
- at '/minimo': minimum: got 1, want 2
- at '/versao': 'latest' does not match pattern '^[0-9]+\\.[0-9]+\\.[0-9]+$'
```

A recusa acontece no pull request, com o nome do campo. `latest` é proibido porque ninguém sabe dizer o que está rodando, nem para qual versão voltar.

## Uma pasta, um serviço

```yaml argo/servicos.yaml
apiVersion: argoproj.io/v1alpha1
kind: ApplicationSet
metadata:
  name: servicos
  namespace: argocd
spec:
  goTemplate: true
  goTemplateOptions: ["missingkey=error"]
  generators:
    - git:
        repoURL: https://github.com/quitanda/quitanda-cluster.git
        revision: main
        files: [{ path: "servicos/*/producao.yaml" }]
  template:
    metadata:
      name: "{{ .nome }}"
    spec:
      project: servicos
      source:
        repoURL: https://github.com/quitanda/quitanda-cluster.git
        targetRevision: main
        path: carta
        helm: { valueFiles: ["../{{ .path.path }}/producao.yaml"] }
      destination: { name: producao, namespace: "{{ .nome }}" }
      syncPolicy:
        automated: { prune: true, selfHeal: true }
        syncOptions: [CreateNamespace=true]
```

O **ApplicationSet** olha o Git e cria uma aplicação do Argo CD para cada `producao.yaml` que achar. Serviço número treze: crie a pasta, peça revisão, pronto.

O Argo CD pode rodar no seu cluster ou ser o [gerenciado pela AWS](/conceitos/gitops-no-eks-com-argo-cd). O arquivo é quase o mesmo nos dois.

## Da mudança ao ar

**Publicar a versão 1.5.0 de pedidos**

```fluxo
1. Testes passam | no repositório do código
2. Imagem vai ao ECR | com a etiqueta 1.5.0, que nunca muda
3. Pull request no repositório do cluster | uma linha: versao: "1.5.0"
4. Alguém aprova | e vê exatamente o que muda
5. Argo CD iguala | cria cópias novas antes de tirar as velhas
6. Painel do serviço | dez minutos de olho nos erros
```

O robô do CI consegue **propor** a mudança. Ele não tem acesso ao cluster. Uma senha roubada do CI abre um pull request, e não a produção.

Deu errado? `git revert`, aprovar, e o Argo CD volta à versão anterior. Leva o tempo de ligar as cópias velhas, perto de um minuto.

## E o banco de dados?

Se a versão nova muda uma tabela, a velha ainda está no ar durante a troca. As duas precisam funcionar com a tabela nova. Por isso, a mudança vai em partes: primeiro **acrescentar** a coluna, depois publicar o código que a usa, e só na semana seguinte apagar a antiga. Assim, o `git revert` continua funcionando.

## O que foi testado

O molde foi montado com Helm 4 para os dois serviços, e a recusa é a saída real dele. O Argo CD e o cluster não foram executados aqui.

A seguir, [observar, escalar e proteger](/conceitos/servicos-no-eks-observar-escalar-e-proteger).

> [!atencao] O molde atinge todo mundo
>
> Uma mudança em `carta/` chega aos doze serviços no mesmo minuto. Publique o molde com número de versão, e mude um serviço pequeno primeiro. Foi com um molde "só um pouquinho melhor" que muita empresa derrubou tudo de uma vez.
