> [!definicao]
>
> A **origem** é a pasta de onde saem os manifestos. O Argo CD aceita **YAML puro**, **Kustomize**, **Helm** e outros, e **descobre qual é** olhando os arquivos que estão lá.

> [!analogia] O cozinheiro que reconhece a embalagem
>
> Chega uma sacola na cozinha. Tem **legumes soltos**? Lava e usa. É uma **caixa de bolo pronto**, com instruções? Segue as instruções. É um **kit com molho à parte**? Mistura. Ninguém precisa avisar: a embalagem diz. No fim, tudo vira prato.

```animacao
sacola-na-cozinha-argocd
```

## Como ele decide

| Achou na pasta | Trata como | Roda por baixo |
| --- | --- | --- |
| `Chart.yaml` | [Helm](/conceitos/helm-no-argo-cd) | `helm template` |
| `kustomization.yaml` | [Kustomize](/conceitos/kustomize-no-argo-cd) | `kustomize build` |
| Nenhum dos dois | Pasta comum | Lê `.yaml`, `.yml`, `.json` e Jsonnet |

Para ver o que ele escolheu:

```bash
kubectl get app vitrine-producao -n argocd -o jsonpath='{.status.sourceType}'
```

```text
Kustomize
```

## Pasta comum: só o primeiro nível

Uma pasta com arquivos dentro de outras:

```arvore
extra/
  avisos.yaml
  a/
    avisos.yaml
  b/
    avisos.yaml
```

Sem ajuste nenhum, ele acha **um** recurso. É a surpresa mais comum de quem começa:

```text
GROUP  KIND       NAMESPACE  NAME    ORPHANED
       ConfigMap  extra      avisos  No
```

Peça para descer:

```bash
argocd app set extra --directory-recurse
argocd app get extra
```

```text
GROUP  KIND       NAMESPACE  NAME      STATUS     HEALTH   HOOK  MESSAGE
       ConfigMap  extra      avisos    OutOfSync  Missing
       ConfigMap  extra      avisos-a  OutOfSync  Missing
       ConfigMap  extra      avisos-b  OutOfSync  Missing
```

No arquivo, com um filtro para pular a pasta `b`:

```yaml extra.yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: extra
  namespace: argocd
spec:
  project: default
  source:
    repoURL: http://gitea.git.svc/loja/entregas.git
    targetRevision: main
    path: extra
    directory:
      recurse: true
      exclude: "b/*"
  destination:
    server: https://kubernetes.default.svc
    namespace: extra
  syncPolicy:
    syncOptions:
      - CreateNamespace=true
```

Existe também `include`, o contrário. Para mais de um padrão, use chaves: `"{b/*,rascunho.yaml}"`.

## Qual ferramenta escolher

| Situação | Escolha |
| --- | --- |
| Poucos arquivos, um ambiente | YAML puro |
| A mesma aplicação em teste e produção, com pequenas mudanças | Kustomize |
| Um programa pronto, de outra empresa | Helm, com o chart deles |
| Muitas instalações com muitos ajustes | Helm |

Não é preciso escolher uma só. Um time comum usa Helm para o que vem de fora e Kustomize para o que é seu.

## Veja o resultado antes

```bash
argocd app manifests vitrine-producao
```

Isso imprime exatamente o que seria aplicado, com tudo já montado. É a melhor pergunta para “por que ele está criando isso?”.

## E se eu usar outra ferramenta?

Há os **plugins** (*config management plugins*): você ensina um comando novo, que roda ao lado do repo-server. É útil e custa manutenção. Antes, veja se [gerar os manifestos no Git](/conceitos/manifestos-renderizados-no-argo-cd) não resolve.

> [!nao] Arquivo que parece manifesto e não é
>
> Um `values.yaml` ou um exemplo com `apiVersion` e `kind` dentro da pasta pode ser lido por engano. Use `exclude`, ou escreva no arquivo o comentário `# +argocd:skip-file-rendering`.

> [!atencao] Escolheu à força, ele obedece
>
> Se você escreve um bloco `directory:` numa pasta que tem `kustomization.yaml`, ele **não** usa o Kustomize: trata tudo como arquivo solto e se atrapalha. Só declare a ferramenta quando for mesmo ela.
