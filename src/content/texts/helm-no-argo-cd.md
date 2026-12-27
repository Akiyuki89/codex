> [!definicao]
>
> O **Helm** empacota aplicações em **charts** com valores ajustáveis. O Argo CD usa o Helm como **gerador**: roda `helm template`, recebe os manifestos prontos e cuida do resto do jeito dele.

> [!analogia] A receita da marca, o fogão é seu
>
> O pacote de bolo traz a receita. O Argo CD **lê a receita** e cozinha no próprio fogão. Se você ligar para a fábrica e perguntar “quantos bolos assei?”, ela não sabe. O `helm list` é essa ligação: volta vazio, e o bolo está na mesa.

```animacao
receita-da-marca-argocd
```

## Instalar um chart público

```yaml recados.yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: recados
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://stefanprodan.github.io/podinfo   # o repositório de charts
    chart: podinfo                                    # "chart" no lugar de "path"
    targetRevision: 7.0.0                             # a versão do CHART
    helm:
      releaseName: recados
      valuesObject:
        replicaCount: 2
        ui:
          message: "Boas festas da loja"
  destination:
    server: https://kubernetes.default.svc
    namespace: recados
  syncPolicy:
    syncOptions:
      - CreateNamespace=true
```

```bash
kubectl apply -f recados.yaml
argocd app sync recados
```

```text
GROUP  KIND        NAMESPACE  NAME             STATUS   HEALTH       HOOK  MESSAGE
       Namespace              recados          Running  Synced             namespace/recados created
       Service     recados    recados-podinfo  Synced   Healthy            service/recados-podinfo created
apps   Deployment  recados    recados-podinfo  Synced   Progressing        deployment.apps/recados-podinfo created
```

Agora pergunte à fábrica:

```bash
helm list -A
```

```text
NAME	NAMESPACE	REVISION	UPDATED	STATUS	CHART	APP VERSION
```

Vazio. Não houve instalação do Helm, então `helm upgrade`, `helm rollback` e `helm uninstall` não têm o que fazer. Os equivalentes são [sync](/conceitos/sincronizacao-no-argo-cd), [rollback](/conceitos/rollback-no-argo-cd) e [apagar a aplicação](/conceitos/apagar-uma-application).

## Onde escrever os valores

Do mais fraco ao mais forte. O último que falar ganha:

| Lugar | Uso |
| --- | --- |
| `values.yaml` do chart | Os padrões de quem fez |
| `valueFiles` | Arquivos do seu repositório |
| `values` | Um texto dentro da `Application` |
| `valuesObject` | O mesmo, em YAML de verdade. **Prefira este** |
| `parameters` | Um valor avulso, como o `--set` |

O `parameters` ganha de todos, e engana. Alguém rodou isto semanas atrás:

```bash
argocd app set recados -p replicaCount=3
```

E agora o seu `replicaCount: 2` no arquivo não faz efeito:

```text
{"parameters":[{"name":"replicaCount","value":"3"}],"releaseName":"recados","valuesObject":{"replicaCount":2, ...}}
```

Para desfazer: `argocd app unset recados -p replicaCount`.

## Um chart seu, com valores por ambiente

Quando o chart mora no seu repositório, use `path` e liste os arquivos:

```yaml
source:
  repoURL: http://gitea.git.svc/loja/entregas.git
  targetRevision: main
  path: charts/api
  helm:
    valueFiles:
      - values.yaml
      - values-producao.yaml      # o último ganha
```

O chart é de fora e os valores são seus? Isso pede [duas origens](/conceitos/varias-origens-no-argo-cd).

## Chart guardado como imagem (OCI)

Muitos charts hoje ficam no mesmo registry das imagens. Dois cuidados: o endereço vai **com** `oci://`, e o `path` é um ponto.

```yaml recados-oci.yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: recados-oci
  namespace: argocd
spec:
  project: default
  source:
    repoURL: oci://ghcr.io/stefanprodan/charts/podinfo
    targetRevision: 7.1.0
    path: .
  destination:
    server: https://kubernetes.default.svc
    namespace: recados-oci
  syncPolicy:
    syncOptions:
      - CreateNamespace=true
```

## O erro comum

Um chart que **sorteia** uma senha quando você não informa. Com o Helm puro, sorteia uma vez. Aqui, o chart é montado a cada comparação: senha nova toda vez, `OutOfSync` eterno e, com sync automático, a senha trocando sozinha. Informe a senha, de preferência por um [Secret que já existe](/conceitos/segredos-no-gitops).

> [!nao] Faixa de versão em produção
>
> `targetRevision: "7.*"` instala a próxima versão assim que ela sair, sem *pull request* e sem ninguém olhando. Escreva o número inteiro.

> [!atencao] O Helm de dentro é o 4
>
> Desde a versão 3.5, o Argo CD traz o Helm 4, e alguns charts saem um pouco diferentes do que saíam com o Helm 3. Depois de atualizar o Argo CD, é normal ver uma aplicação `OutOfSync` sem ninguém ter mexido. Leia o diff e sincronize. O campo antigo `helm.version: v3` é ignorado.
