> [!definicao]
>
> Em **GitOps**, o estado desejado mora em um repositório. O **Argo CD** compara esse repositório com o cluster o tempo todo e avisa, ou conserta, quando os dois se separam. Com o Istio funciona bem, desde que você saiba de **dois campos** que o próprio Istio muda.

> [!analogia] O quadro da cozinha do hotel
>
> O chef escreve o cardápio no quadro. O ajudante olha o quadro e a cozinha, o dia todo: sobrou um prato que não está lá? Tira. Falta um? Faz. Mas o **termostato** do forno muda sozinho, e o ajudante precisa saber que isso **não é erro**, ou passa o dia brigando com ele.

```animacao
quadro-da-cozinha-istio
```

## O que vai no repositório

```arvore
mesh/
  instalacao/
    base.yaml
    istiod.yaml
    valores-istiod.yaml
  regras/
    mtls-estrito.yaml
    log-de-acesso.yaml
  loja/
    rotas.yaml
    permissoes.yaml
```

`instalacao` e `regras` são da equipe de plataforma. `loja` é do time da loja, que abre o próprio pull request.

## Quem briga com quem

O Argo CD compara o que o Helm **gera** com o que está no cluster. Dá para fazer a mesma comparação à mão. Instale o Istio com o Helm e pergunte a diferença logo depois:

```bash
helm template istio-base istio/base -n istio-system | kubectl diff -f - > base.diff
helm template istiod istio/istiod -n istio-system   | kubectl diff -f - > istiod.diff
grep -hE '^[-+] ' base.diff istiod.diff | cut -c1-90
```

```text o que mudou sozinho, minutos depois da instalação
      2 +  failurePolicy: Ignore
      2 -  failurePolicy: Fail
```

São dois campos, e os dois são trabalho do istiod:

- `caBundle`: o certificado que o Kubernetes usa para confiar no istiod. Ele só existe depois de o istiod subir.
- `failurePolicy`: nasce `Ignore`, para o cluster não travar durante a instalação. Quando o istiod fica pronto, ele troca para `Fail`.

Sem aviso, o Argo CD marca **OutOfSync** para sempre. Com a correção automática ligada, ele desfaz, o istiod refaz, e os dois brigam o dia inteiro.

## As duas aplicações

A partir daqui, a configuração vem da documentação do Argo CD: ele não foi instalado neste laboratório.

```yaml trecho
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: istio-base
  namespace: argocd
  annotations: { argocd.argoproj.io/sync-wave: "0" }
spec:
  project: plataforma
  source:
    repoURL: https://blob.istio.io/istio-release/charts
    chart: base
    targetRevision: 1.32.2             # versão exata, nunca "a última"
  destination: { server: https://kubernetes.default.svc, namespace: istio-system }
  syncPolicy:
    syncOptions: [CreateNamespace=true, ServerSideApply=true]
  ignoreDifferences:
    - group: admissionregistration.k8s.io
      kind: ValidatingWebhookConfiguration
      jqPathExpressions:
        - .webhooks[]?.clientConfig.caBundle
        - .webhooks[]?.failurePolicy
```

A segunda, `istiod`, é parecida: `chart: istiod`, onda `"1"`, e o mesmo `ignoreDifferences`, também para `MutatingWebhookConfiguration`.

```ramos
Por que essas opções?
ServerSideApply=true -> os tipos do Istio são grandes demais para o jeito antigo de aplicar
sync-wave -> a base vem antes do istiod, que vem antes das regras
targetRevision exato -> uma versão nova só entra por pull request
RespectIgnoreDifferences=true -> acrescente se a sincronização automática estiver desfazendo os dois campos
```

Uma pegadinha das ondas: entre **Applications**, a espera só funciona se o Argo CD souber dizer se uma Application está saudável. Isso se configura no `argocd-cm`, em `resource.customizations`.

## O dia a dia

**Mudar uma rota**

```fluxo
Pull request em loja/rotas.yaml
A esteira confere com istioctl analyze
Alguém do time aprova
O Argo CD vê o Git novo e aplica
Deu errado? git revert, e ele aplica a volta
```

Para dividir o tráfego aos poucos, veja [Canário com Argo Rollouts](/conceitos/canario-com-argo-rollouts-e-istio).

> [!nao] Ignorar o recurso inteiro para a tela ficar verde
>
> Se você ignora o webhook todo, uma mudança perigosa nele passa sem aviso. Ignore **os campos** que o istiod escreve, e nada mais.

> [!atencao] Git manda, com duas exceções
>
> O Argo CD mantém o cluster igual ao repositório. O istiod escreve o `caBundle` e o `failurePolicy`: diga isso a ele, e a briga acaba.
