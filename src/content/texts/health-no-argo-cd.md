> [!definicao]
>
> A **saúde** (*health*) diz se os recursos **estão funcionando**. O Argo CD conhece os tipos comuns do Kubernetes e sabe o que olhar em cada um: réplicas prontas, disco conectado, endereço recebido.

> [!analogia] O bolo no forno
>
> Seguir a receita ao pé da letra é o **sync**. Espetar o palito é a **saúde**. “Ainda cru” é `Progressing`: espere. “Queimou” é `Degraded`: faça algo. A receita pode estar perfeita e o forno, desligado.

```animacao
bolo-no-forno-argocd
```

## As etiquetas

| Saúde | No forno | Quando aparece |
| --- | --- | --- |
| `Healthy` | Palito saiu seco | Tudo pronto |
| `Progressing` | Ainda assando | Pods subindo, endereço a caminho |
| `Degraded` | Queimou | Falhou, ou passou do tempo |
| `Suspended` | Forno em pausa | Alguém pausou de propósito |
| `Missing` | Nem foi ao forno | Nada foi criado ainda |
| `Unknown` | Não dá para ver | A verificação falhou |

A aplicação mostra a pior nota entre os seus recursos. Um só `Degraded`, e ela toda fica `Degraded`.

## O que ele olha em cada tipo

| Recurso | Está saudável quando |
| --- | --- |
| Deployment, StatefulSet | Todas as réplicas estão **na versão nova** e prontas |
| Service `LoadBalancer`, Ingress | Recebeu um IP ou um nome |
| PersistentVolumeClaim | Está ligado a um disco |
| Job | Terminou bem |
| HorizontalPodAutoscaler | Consegue ler a métrica |
| ConfigMap, Secret | Não tem saúde: existir basta |

## Veja a árvore de um problema

Com a imagem `7.9.9`, que não existe, peça a árvore detalhada:

```bash
argocd app get vitrine -o tree=detailed
```

```text
KIND/NAME                         STATUS  HEALTH       MESSAGE
Service/vitrine                   Synced  Healthy
Deployment/vitrine                Synced  Progressing  Waiting for rollout to finish: 1 out of 2 new replicas...
├─ReplicaSet/vitrine-6f85f58dc5           Progressing  Waiting for rollout to finish: 0 out of 1 new replicas...
│ └─Pod/vitrine-6f85f58dc5-lffcn          Degraded     ... ghcr.io/stefanprodan/podinfo:7.9.9: not found
└─ReplicaSet/vitrine-f8f7b7cd4            Healthy
  ├─Pod/vitrine-f8f7b7cd4-cj88f           Healthy
  └─Pod/vitrine-f8f7b7cd4-xk98w           Healthy
```

Desça até a folha com a pior nota. Ali está o motivo: **not found**. E note a boa notícia: os dois Pods antigos continuam de pé, porque o Kubernetes só tira o velho quando o novo fica pronto.

A tabela acima foi encurtada para caber; a sua tem também a idade e a razão completa.

## Por que Progressing demora a virar Degraded

O Deployment espera **10 minutos** antes de desistir. É o campo `progressDeadlineSeconds`, com 600 segundos de padrão. Quer saber antes? Diminua:

```yaml
spec:
  progressDeadlineSeconds: 120
```

## Esperar num script

```bash
argocd app wait vitrine --health --timeout 120
```

Termina bem quando fica `Healthy`. Se o tempo acabar, termina com erro, e o pipeline para ali.

## Quando a nota atrapalha

Um recurso sem importância está derrubando a nota da aplicação? Tire-o da conta:

```yaml
metadata:
  annotations:
    argocd.argoproj.io/ignore-healthcheck: "true"
```

Tipos criados por [operators](/conceitos/operators) podem precisar de uma regra própria, escrita em Lua no `argocd-cm`. Muitos já vêm prontos.

> [!nao] Confiar na saúde sem probe
>
> Sem [readiness probe](/conceitos/probes), “pronto” quer dizer “o processo abriu”. A página pode dar erro em todos os acessos, e a etiqueta fica verde. O palito é a probe: sem ele, você só está olhando o forno por fora.

> [!atencao] Faltar um não é Missing
>
> Se **parte** dos recursos sumiu, a saúde mostra a nota dos que existem, e quem denuncia a falta é o `OutOfSync`. O `Missing` só aparece quando **nenhum** existe. Era diferente antes da versão 3.4, e muita página antiga ainda conta do jeito velho.
