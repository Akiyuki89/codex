> [!definicao]
>
> **GitOps** é guardar em um repositório a descrição completa do que deve rodar, e deixar um programa **igualar** o cluster a ela, o tempo todo. O programa mais usado é o [Argo CD](/conceitos/o-que-e-argo-cd). No EKS, você pode instalá-lo como em qualquer cluster, ou pedir à AWS que o opere, com a **EKS Capability for Argo CD**.

> [!analogia] A planta da obra manda
>
> Na obra, vale o que está na **planta**. Quer mudar uma porta de lugar? Muda-se a planta, com a assinatura do engenheiro, e o mestre executa. Se um pedreiro abre uma janela por conta própria, o mestre compara com a planta no fim do dia e **fecha a janela**. E, se a obra pegar fogo, a mesma planta constrói outra igual.

```animacao
planta-da-obra-aws
```

## O repositório

```arvore
quitanda-cluster
├── base
│   ├── kustomization.yaml
│   └── api.yaml # Deployment e Service, iguais em todo lugar
└── ambientes
    ├── teste
    │   └── kustomization.yaml # uma cópia, versão nova
    └── producao
        └── kustomization.yaml # seis cópias, versão aprovada
```

O [Kustomize](/conceitos/kustomize), que já vem no `kubectl`, monta cada ambiente a partir da base:

```yaml base/api.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 1
  selector:
    matchLabels:
      app: api
  template:
    metadata:
      labels:
        app: api
    spec:
      containers:
        - name: api
          image: quitanda/api
```

```yaml base/kustomization.yaml
resources:
  - api.yaml
```

```yaml ambientes/producao/kustomization.yaml
namespace: loja
resources:
  - ../../base
replicas:
  - name: api
    count: 6
images:
  - name: quitanda/api
    newName: 123456789012.dkr.ecr.sa-east-1.amazonaws.com/quitanda/api
    newTag: 1.5.0
```

Publicar é mudar **uma linha**. Aqui está o que o CI faz depois de subir a imagem, e o que muda no resultado:

```bash publicar.sh
kubectl kustomize ambientes/producao > antes.yaml
sed -i 's/newTag: .*/newTag: 1.6.0/' ambientes/producao/kustomization.yaml
kubectl kustomize ambientes/producao > depois.yaml

grep -E 'namespace|replicas|image:' depois.yaml
echo "--- o que mudou"
diff antes.yaml depois.yaml
```

```text saída
  namespace: loja
  replicas: 6
      - image: 123456789012.dkr.ecr.sa-east-1.amazonaws.com/quitanda/api:1.6.0
--- o que mudou
17c17
<       - image: 123456789012.dkr.ecr.sa-east-1.amazonaws.com/quitanda/api:1.5.0
---
>       - image: 123456789012.dkr.ecr.sa-east-1.amazonaws.com/quitanda/api:1.6.0
```

O comando seguinte do CI seria `git commit` em uma proposta de mudança. Alguém aprova, e o Argo CD faz o resto. **O CI não tem senha do cluster**, e isso elimina o segredo mais perigoso da esteira.

## A aplicação

```yaml loja.yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: loja
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/quitanda/quitanda-cluster.git
    targetRevision: main
    path: ambientes/producao
  destination:
    name: producao
    namespace: loja
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
```

`prune` apaga do cluster o que sumiu do Git. `selfHeal` desfaz o que foi mudado à mão. Comece **sem** os dois, olhe as diferenças por uns dias, e ligue depois. A primeira ligação de `prune` em cima de um cluster bagunçado apaga coisas que alguém usava.

## Instalado por você ou gerenciado

| | No seu cluster | EKS Capability |
| --- | --- | --- |
| Onde roda | Nos seus nós | Do lado da AWS |
| Quem atualiza | Você | AWS |
| Login | O que você configurar | Só [Identity Center](/conceitos/um-login-para-todas-as-contas-no-identity-center) |
| Outros clusters | Com credenciais que você guarda | Com *access entries* do EKS, sem senha |
| Clusters fora do EKS | Sim | **Não** |
| Plugins e extensões de tela | Sim | **Não** |
| Papéis | Livres | Admin, editor e leitor |
| Preço | Os nós que ele ocupa | Por hora, mais uma parte por aplicação |

```bash
aws eks create-capability --cluster-name producao --capability-name argocd \
  --type ARGOCD --delete-propagation-policy RETAIN \
  --role-arn arn:aws:iam::123456789012:role/quitanda-argocd \
  --configuration file://argocd.json
```

O `argocd.json` leva o namespace, o ARN do Identity Center e quem é administrador. O papel confia em `capabilities.eks.amazonaws.com`, com as ações `sts:AssumeRole` e `sts:TagSession`. Esta parte segue a documentação, sem cluster real.

## Os três tropeços do gerenciado

**1. O cluster não vem cadastrado**, nem o próprio. E o endereço de sempre, `https://kubernetes.default.svc`, não é aceito. Cadastre com o ARN:

```yaml cluster.yaml
apiVersion: v1
kind: Secret
metadata:
  name: producao
  namespace: argocd
  labels:
    argocd.argoproj.io/secret-type: cluster
stringData:
  name: producao
  server: arn:aws:eks:sa-east-1:123456789012:cluster/producao
  project: default
```

**2. Cadastrado não é autorizado.** O papel do Argo CD entra no cluster sem poder fazer nada, e a sincronização é recusada por falta de permissão. Ele precisa **ler** o cluster inteiro e **escrever** nos namespaces das aplicações. Um ponto de partida:

```bash
PAPEL=arn:aws:iam::123456789012:role/quitanda-argocd
POLITICA=arn:aws:eks::aws:cluster-access-policy
aws eks associate-access-policy --cluster-name producao --principal-arn $PAPEL \
  --policy-arn $POLITICA/AmazonEKSAdminViewPolicy --access-scope type=cluster
aws eks associate-access-policy --cluster-name producao --principal-arn $PAPEL \
  --policy-arn $POLITICA/AmazonEKSAdminPolicy --access-scope type=namespace,namespaces=loja,estoque
```

O exemplo da documentação usa `AmazonEKSClusterAdminPolicy`, que dá poder total, e avisa para não levá-lo à produção.

**3. Sem Identity Center, não há login.** Usuário local não existe. Quem não tem, [liga antes](/conceitos/um-login-para-todas-as-contas-no-identity-center).

## Quanto custa

Preço de São Paulo em 1º de janeiro de 2027: US$ 0,038236 por hora, e US$ 0,001896 por hora para cada aplicação.

```py argo.py
HORA, APLICACAO = 0.038236, 0.001896
for n in (5, 20, 100):
    print(f"{n:>3} aplicações: US$ {730 * (HORA + n * APLICACAO):.2f} por mês".replace(".", ","))
```

O resultado:

```text saída
  5 aplicações: US$ 34,83 por mês
 20 aplicações: US$ 55,59 por mês
100 aplicações: US$ 166,32 por mês
```

Instalado por você, o Argo CD ocupa de 1 a 2 vCPUs e alguns gigabytes, e pede atualização a cada poucos meses. O preço é parecido. O que se compra é o trabalho de operar.

## Segredos não vão para o Git

Nem codificados em base64, que qualquer um desfaz. Guarde no [Secrets Manager](/conceitos/aws-secrets-manager) e deixe no Git só a **referência**. Os caminhos estão em [External Secrets com Argo CD](/conceitos/external-secrets-no-argo-cd) e [Sealed Secrets](/conceitos/sealed-secrets).

```ramos
Vale a pena?
Um time, um cluster, três serviços -> kubectl apply no CI ainda serve
Vários ambientes ou clusters -> Argo CD
Já uso Identity Center, e só EKS -> O gerenciado
Preciso de plugin, ou tenho cluster fora da AWS -> Instalado por você
```

> [!nao] HPA e Git brigam
>
> Se o arquivo diz `replicas: 6` e o [HPA](/conceitos/hpa) pôs 11, o `selfHeal` volta para 6, e assim por diante. Tire o campo `replicas` do Git nos serviços que escalam sozinhos.

> [!atencao] Mudança de emergência também passa pelo Git
>
> Às três da manhã, o `kubectl edit` é desfeito em minutos, e parece que o cluster enlouqueceu. Combine antes o caminho rápido: um commit direto, com revisão depois, ou a pausa da sincronização daquela aplicação.
