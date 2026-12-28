> [!definicao]
>
> **App of apps** (aplicação de aplicações) é uma **Application raiz** cuja pasta no Git contém **outras Applications**. Sincronizar a raiz cria todas elas.

> [!analogia] A caixa de mudança com a lista
>
> Na mudança, uma caixa vai por cima de todas, marcada **ABRA PRIMEIRO**. Dentro não há pratos nem roupas: há a lista das outras caixas e o cômodo de cada uma. Quem recebe essa caixa consegue montar a casa inteira. A raiz é essa caixa.

```animacao
abra-primeiro-argocd
```

## O problema

Cada aplicação precisa de um `kubectl apply` da ficha dela. Com três, tudo bem. Com trinta, alguém esquece uma, e ninguém sabe dizer quais existiam no cluster que queimou.

## A pasta de fichas

```arvore
entregas/
  aplicacoes/
    estoque.yaml
    frete.yaml
  servicos/
    estoque/
      app.yaml
    frete/
      app.yaml
```

Em `aplicacoes/` ficam as **fichas**. Em `servicos/`, os manifestos de verdade. Uma ficha:

```yaml aplicacoes/estoque.yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: estoque
  namespace: argocd
  annotations:
    argocd.argoproj.io/sync-wave: "0"
  finalizers:
    - resources-finalizer.argocd.argoproj.io
spec:
  project: default
  source:
    repoURL: http://gitea.git.svc/loja/entregas.git
    targetRevision: main
    path: servicos/estoque
  destination:
    server: https://kubernetes.default.svc
    namespace: estoque
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true
```

A do `frete` é igual, com os nomes trocados e a onda `"1"`.

## A raiz

```yaml raiz.yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: raiz
  namespace: argocd
spec:
  project: default
  source:
    repoURL: http://gitea.git.svc/loja/entregas.git
    targetRevision: main
    path: aplicacoes
  destination:
    server: https://kubernetes.default.svc
    namespace: argocd
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
```

Repare no destino: `argocd`. É lá que as fichas moram. Aplique **só este arquivo**:

```bash
kubectl apply -f raiz.yaml
argocd app get raiz
```

```text
GROUP        KIND         NAMESPACE  NAME     STATUS  HEALTH   MESSAGE
argoproj.io  Application  argocd     estoque  Synced  Healthy  application.argoproj.io/estoque unchanged
argoproj.io  Application  argocd     frete    Synced  Healthy  application.argoproj.io/frete unchanged
```

Aplicação nova? Um arquivo novo em `aplicacoes/`, num *pull request*.

## Fazer uma esperar a outra

As ondas acima dizem “primeiro o estoque, depois o frete”. Mas, na instalação padrão, o Argo CD não calcula a saúde de uma **Application filha**. A raiz cria as duas quase juntas, mesmo que o estoque esteja quebrado.

Para a espera funcionar, ensine a ele essa conta, em `argocd-cm`:

```yaml argocd-cm.yaml
data:
  resource.customizations.health.argoproj.io_Application: |
    hs = {}
    hs.status = "Progressing"
    hs.message = ""
    if obj.status ~= nil then
      if obj.status.health ~= nil then
        hs.status = obj.status.health.status
        if obj.status.health.message ~= nil then
          hs.message = obj.status.health.message
        end
      end
    end
    return hs
```

Agora, com uma imagem que não existe no estoque, o frete nem nasce:

```text
GROUP        KIND         NAMESPACE  NAME     STATUS     HEALTH       MESSAGE
argoproj.io  Application  argocd     estoque  Synced     Progressing  application.argoproj.io/estoque created
argoproj.io  Application  argocd     frete    OutOfSync  Missing
```

Consertada a imagem no Git, a raiz seguiu sozinha e criou o frete.

## Tirar da lista é apagar

Com `prune` na raiz e o `finalizer` na ficha, remover `aplicacoes/frete.yaml` apaga a aplicação **e** tudo o que ela criou. Foi o que aconteceu no laboratório: sobrou só o namespace vazio.

Sem o `finalizer`, some a ficha e os recursos ficam rodando sem dono. Veja [Apagar uma Application](/conceitos/apagar-uma-application).

> [!sim] Para montar um cluster do zero
>
> Aplicações diferentes entre si, cada uma com seu jeito, e uma ordem entre elas: primeiro o que é base, depois os serviços.

> [!nao] Para trinta fichas iguais
>
> Se só muda o nome, você está copiando e colando. O [ApplicationSet](/conceitos/applicationset) gera as fichas a partir de um molde.

> [!atencao] A pasta da raiz é zona de administrador
>
> Quem edita ali escolhe o campo `project` de cada ficha, e pode escolher um projeto sem cercas. Exija revisão da equipe de plataforma nessa pasta. Times comuns escrevem só na pasta do próprio serviço.
