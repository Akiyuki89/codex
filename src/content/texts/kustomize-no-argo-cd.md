> [!definicao]
>
> O **Kustomize** monta manifestos a partir de uma **base** e de **ajustes** por ambiente. O Argo CD já o traz embutido: basta apontar o `path` para uma pasta que tenha `kustomization.yaml`.

> [!analogia] O molde de vestido
>
> A costureira tem **um molde**. Para a Ana, encurta a barra. Para a Bia, alarga o ombro. Ela não desenha dois vestidos do zero: anota num papel **só o que muda** e prende no molde. A base é o molde. O ambiente é o papelzinho.

```animacao
molde-de-vestido-argocd
```

## As pastas

```arvore
loja/
  base/
    deployment.yaml
    service.yaml
    kustomization.yaml
  teste/
    kustomization.yaml
  producao/
    kustomization.yaml
```

O molde lista os arquivos comuns:

```yaml loja/base/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - deployment.yaml
  - service.yaml
```

A produção diz só o que é dela: três réplicas e a versão estável.

```yaml loja/producao/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - ../base
replicas:
  - name: vitrine
    count: 3
images:
  - name: ghcr.io/stefanprodan/podinfo
    newTag: 7.0.0
```

O teste já está na versão nova, com `newTag: 7.1.0`, e não mexe nas réplicas. Se o Kustomize é novidade, comece por [Kustomize](/conceitos/kustomize).

## Uma Application por ambiente

```yaml vitrine-producao.yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: vitrine-producao
  namespace: argocd
spec:
  project: default
  source:
    repoURL: http://gitea.git.svc/loja/entregas.git
    targetRevision: main
    path: loja/producao
  destination:
    server: https://kubernetes.default.svc
    namespace: loja-producao
  syncPolicy:
    syncOptions:
      - CreateNamespace=true
```

A de teste é igual, com `teste` no lugar de `producao`. Sincronize as duas de uma vez:

```bash
argocd app sync vitrine-teste vitrine-producao
kubectl get deploy vitrine -n loja-producao
kubectl get deploy vitrine -n loja-teste
```

```text
NAME      READY   UP-TO-DATE   AVAILABLE   AGE
vitrine   3/3     3            3           8s
NAME      READY   UP-TO-DATE   AVAILABLE   AGE
vitrine   1/1     1            1           9s
```

Cansou de repetir a `Application`? É para isso que existe o [ApplicationSet](/conceitos/applicationset).

## Publicar é mudar uma linha

```bash
cd loja/producao
kustomize edit set image ghcr.io/stefanprodan/podinfo:7.1.0
git commit -am "Produção na 7.1.0"
git push
```

O comando edita o arquivo por você, sem risco de errar um espaço. É o que um pipeline costuma rodar.

## Conferir no seu computador

O Argo CD roda `kustomize build` na pasta. Rode o mesmo antes de enviar:

```bash
kubectl kustomize loja/producao
```

Deu erro aqui? Daria erro lá. Ponha esse comando no CI, para todos os ambientes, em todo *pull request*.

## Ajustes pela Application

O campo `source.kustomize` aceita `images`, `replicas`, `namePrefix`, `patches` e outros:

```yaml
source:
  path: loja/producao
  kustomize:
    images:
      - ghcr.io/stefanprodan/podinfo:7.1.0
```

Isso **ganha** do que está na pasta. Parece prático, e cria dois lugares onde a versão pode estar escrita. Use quando quem gera a `Application` for uma ferramenta, como o [Image Updater](/conceitos/argo-cd-image-updater) ou o ApplicationSet.

> [!sim] Ambientes como pastas
>
> Todos no mesmo ramo, lado a lado. Um `diff` entre `teste` e `producao` mostra a distância entre eles.

> [!nao] Ambientes como ramos
>
> Um ramo por ambiente parece natural e vira briga: correções copiadas à mão e ramos que se afastam. O motivo está em [Estrutura de repositórios](/conceitos/estrutura-de-repositorios-gitops).

> [!atencao] ConfigMap gerado e a sobra
>
> O `configMapGenerator` cria um nome novo a cada mudança, como `config-7h2k`. O antigo vira sobra. Sem [prune](/conceitos/prune-no-argo-cd), eles se acumulam e deixam a aplicação `OutOfSync`. É um dos melhores motivos para ligar o prune.
