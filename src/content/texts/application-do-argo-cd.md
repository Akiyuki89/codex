> [!definicao]
>
> A **`Application`** é um objeto do Kubernetes que responde a três perguntas: **de onde** vem a configuração (*source*), **para onde** ela vai (*destination*) e **com quais regras** (*syncPolicy*).

> [!analogia] A etiqueta da encomenda
>
> Toda caixa dos correios tem **remetente**, **destinatário** e avisos como “frágil” ou “entregar à tarde”. Falta um deles, a caixa não anda. A `Application` é essa etiqueta. Dentro da caixa vão os manifestos.

```animacao
etiqueta-da-encomenda-argocd
```

## A etiqueta, linha por linha

```yaml vitrine.yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: vitrine                 # o nome no Argo CD
  namespace: argocd             # onde a ETIQUETA mora
spec:
  project: default              # a qual grupo pertence
  source:                       # REMETENTE
    repoURL: http://gitea.git.svc/loja/entregas.git
    targetRevision: main        # ramo, etiqueta ou commit
    path: vitrine               # a pasta
  destination:                  # DESTINATÁRIO
    server: https://kubernetes.default.svc
    namespace: loja             # onde os RECURSOS vão morar
  syncPolicy:                   # AVISOS
    syncOptions:
      - CreateNamespace=true
```

## Dois namespaces, e quase todo mundo troca

| Campo | Fala de quem |
| --- | --- |
| `metadata.namespace` | Da própria `Application`. É `argocd` |
| `spec.destination.namespace` | Dos Pods, Services e o resto |

Aplicou a `Application` no namespace errado? O Kubernetes aceita, e **nada acontece**: o Argo CD só olha para o `argocd`.

## Origem

- **`repoURL`** — o endereço do repositório, do jeito que o **cluster** o enxerga.
- **`targetRevision`** — qual versão ler: um ramo (`main`), uma tag (`v1.0.0`), um commit. Os detalhes estão em [Como o Argo CD percebe mudanças](/conceitos/como-o-argo-cd-percebe-mudancas).
- **`path`** — a pasta dentro do repositório. Se nela houver Helm ou Kustomize, [ele descobre sozinho](/conceitos/origens-do-argo-cd).

## Destino

Você aponta o cluster por **um** destes campos, nunca pelos dois:

| Campo | Exemplo |
| --- | --- |
| `server` | `https://kubernetes.default.svc` |
| `name` | `in-cluster` |

Os dois exemplos são o mesmo lugar: “o cluster onde eu moro”. Para outros, veja [Vários clusters](/conceitos/varios-clusters-no-argo-cd).

O `destination.namespace` só vale para recursos que **não dizem** o próprio namespace. Se o manifesto traz `namespace: outro`, o manifesto ganha.

## Pelo comando

Para experimentar, dá para criar sem arquivo:

```bash
argocd app create teste \
  --repo http://gitea.git.svc/loja/entregas.git \
  --path vitrine --revision main \
  --dest-server https://kubernetes.default.svc \
  --dest-namespace teste \
  --sync-option CreateNamespace=true
```

```text
application 'teste' created
```

A CLI tem uma vantagem: ela **confere antes de criar**. Com uma pasta que não existe:

```text
application spec for ruim is invalid: InvalidSpecError: Unable to generate manifests in naoexiste: ... app path does not exist
```

Pelo `kubectl apply`, a `Application` nasce do mesmo jeito, e o erro aparece depois, na tela.

## Como ele sabe o que é dele

Cada recurso criado ganha uma anotação com o nome do dono:

```yaml
metadata:
  annotations:
    argocd.argoproj.io/tracking-id: vitrine:apps/Deployment:loja/vitrine
```

Leia: “aplicação `vitrine`, um Deployment, no namespace `loja`, chamado `vitrine`”. Se **duas** aplicações disserem ser donas da mesma coisa, aparece o aviso `SharedResourceWarning`. Resolva: cada recurso tem um dono.

> [!sim] Um arquivo por aplicação
>
> Guarde as `Application` numa pasta própria do Git. Quem chega ao time abre a pasta e vê tudo o que existe.

> [!nao] Criar pela tela e esquecer
>
> O que nasce por cliques só existe no cluster. Perdeu o cluster, perdeu a lista de aplicações.

> [!atencao] O nome vira parte de tudo
>
> Trocar o nome de uma `Application` não a renomeia: cria outra. Se a antiga for apagada com os recursos, o site cai no caminho. Escolha com calma, algo como `vitrine-producao`.
