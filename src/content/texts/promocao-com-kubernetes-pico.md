> [!definicao]
>
> **Escala automática** é o cluster ligar e desligar cópias conforme a demanda. Ela só é tão boa quanto a **medida** que recebe. Se a medida mente, a decisão sai errada.

> [!analogia] O termômetro que só vai até 40
>
> O médico olha: 40 graus. Dá o remédio de 40. Uma hora depois, 40 de novo. A criança está com **42**, mas o termômetro não tem esse número. Trocar de termômetro cura mais rápido que trocar de médico.

```animacao
termometro-curto-kubernetes
```

## O limite que esconde a febre

Este é o centro do projeto:

```yaml piao/base/loja.yaml
apiVersion: apps/v1
kind: Deployment
metadata: { name: loja, labels: { app.kubernetes.io/component: programa } }
spec: # sem replicas: quem decide é a escala
  selector: { matchLabels: { app: loja } }
  progressDeadlineSeconds: 60
  strategy: { rollingUpdate: { maxSurge: 25%, maxUnavailable: 0 } }
  template:
    metadata: { labels: { app: loja, usa-banco: "sim" } }
    spec:
      priorityClassName: venda
      automountServiceAccountToken: false
      terminationGracePeriodSeconds: 30
      securityContext: { runAsNonRoot: true, runAsUser: 1000, seccompProfile: { type: RuntimeDefault } }
      tolerations: # máquina sumida: espera 30 s por ela, e não os 5 minutos de fábrica
        - { key: node.kubernetes.io/unreachable, operator: Exists, effect: NoExecute, tolerationSeconds: 30 }
        - { key: node.kubernetes.io/not-ready, operator: Exists, effect: NoExecute, tolerationSeconds: 30 }
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: topology.kubernetes.io/zone
          whenUnsatisfiable: ScheduleAnyway
          labelSelector: { matchLabels: { app: loja } }
          matchLabelKeys: [pod-template-hash]
      containers:
        - name: loja
          image: piao/loja
          ports: [{ name: http, containerPort: 3000 }]
          env: [{ name: BANCO_HOST, value: banco }]
          envFrom: [{ secretRef: { name: banco-loja } }]
          startupProbe: { httpGet: { path: /pronto, port: http }, periodSeconds: 1, failureThreshold: 30 }
          readinessProbe: { httpGet: { path: /pronto, port: http }, periodSeconds: 2, failureThreshold: 2 }
          livenessProbe: { httpGet: { path: /vivo, port: http }, periodSeconds: 10, timeoutSeconds: 5, failureThreshold: 3 }
          lifecycle: { preStop: { sleep: { seconds: 5 } } }
          resources:
            requests: { cpu: 400m, memory: 72Mi }
            limits: { memory: 160Mi } # de CPU, nenhum: a sobra da máquina é de quem precisar
          securityContext: { allowPrivilegeEscalation: false, readOnlyRootFilesystem: true, capabilities: { drop: [ALL] } }
---
apiVersion: v1
kind: Service
metadata: { name: loja }
spec:
  selector: { app: loja }
  ports: [{ port: 80, targetPort: http }]
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata: { name: loja }
spec:
  maxUnavailable: 1
  unhealthyPodEvictionPolicy: AlwaysAllow
  selector: { matchLabels: { app: loja } }
```

Olhe `resources`. Há **pedido** de processador (400m, quatro décimos de um) e não há **limite**. Muito tutorial manda pôr os dois iguais. Veja o que acontece com 1.200 pedidos por segundo e poucas cópias:

| | Limite igual ao pedido | Sem limite |
| --- | --- | --- |
| A cópia pode gastar | Até 400m, e então é freada | O que sobrar na máquina |
| O escalador lê | No máximo 100% | 250%, se for o caso |
| Com alvo de 80% ou 60%, ele pede | 100 ÷ 80 = **um quarto a mais** | 250 ÷ 60 = **quatro vezes mais** |

O freio limita também o termômetro. Na nossa medição, o jeito com limite saiu de 2 cópias e tinha **4 ou 5** depois de um minuto e meio. O sem limite foi de 3 a **10** em cerca de um minuto. Trocando só essa linha, os erros do primeiro minuto foram de 50% para 8%.

O limite de **memória** fica. Processador que falta deixa lento; memória que falta derruba a máquina inteira.

## A escala

```yaml piao/base/escala.yaml
apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata: { name: loja, labels: { app.kubernetes.io/component: programa } }
spec:
  scaleTargetRef: { name: loja }
  minReplicaCount: 3
  maxReplicaCount: 10
  advanced:
    horizontalPodAutoscalerConfig:
      behavior:
        scaleUp:
          stabilizationWindowSeconds: 0
          policies: [{ type: Percent, value: 200, periodSeconds: 15 }]
        scaleDown:
          stabilizationWindowSeconds: 180
          policies: [{ type: Percent, value: 25, periodSeconds: 60 }]
  triggers:
    - type: cpu
      metricType: Utilization
      metadata: { value: "60" }
    - type: cron # o pico tem hora marcada: a equipe chega antes
      metadata:
        timezone: America/Sao_Paulo
        start: 45 9 * * *
        end: 0 12 * * *
        desiredReplicas: "8"
---
apiVersion: keda.sh/v1alpha1
kind: TriggerAuthentication
metadata: { name: medidor }
spec:
  secretTargetRef: [{ parameter: password, name: banco-medidor, key: BANCO_SENHA }]
---
apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata: { name: embalador, labels: { app.kubernetes.io/component: programa } }
spec:
  scaleTargetRef: { name: embalador }
  minReplicaCount: 0
  maxReplicaCount: 6
  pollingInterval: 5
  cooldownPeriod: 30
  triggers:
    - type: postgresql
      authenticationRef: { name: medidor }
      metadata:
        host: banco.piao.svc.cluster.local
        port: "5432"
        dbName: piao
        userName: medidor
        sslmode: disable
        query: SELECT esperando FROM fila
        targetQueryValue: "100"
```

O KEDA cria e cuida do HPA, o escalador do próprio Kubernetes, e soma gatilhos. Vale o que pedir **mais** cópias.

| Peça | Por que assim |
| --- | --- |
| Alvo de 60% | Os 40% de folga seguram os segundos até o reforço chegar |
| Subida de até 200% a cada 15 s | Pico não espera. Pode triplicar de uma vez |
| Descida de 25% por minuto, após 3 min | A multidão respira e volta |
| `maxReplicaCount: 10` | 10 cópias × 5 conexões = 50. O banco aceita 90 |

A última linha é a mais esquecida. Sem essa conta, a escala da loja **derruba o banco**: cada cópia nova chega pedindo conexões.

## A equipe chega antes

Medir, decidir e ligar levou de 30 a 50 segundos até o primeiro reforço. Se a promoção começa às dez, o gatilho `cron` põe 8 cópias de pé às 9h45. A escala por processador continua ligada, para o que passar do previsto.

## O embalador

Comprar tem de ser rápido. Imprimir a etiqueta pode esperar.

```ts loja/src/aplicacao/embalar.ts
import type { Fila } from './portas.ts';

// Uma rodada. Devolve quantas compras pegou, para quem chama saber se vale descansar.
export async function embalar(fila: Fila, etiqueta: (chave: string) => Promise<void>, quantas = 5) {
  const chaves = await fila.pegar(quantas);
  for (const chave of chaves) {
    await etiqueta(chave);
    await fila.concluir(chave);
  }
  return chaves.length;
}
```

```ts loja/src/embalador.ts
import { setTimeout as esperar } from 'node:timers/promises';
import { embalar } from './aplicacao/embalar.ts';
import { abrir, filaNoPostgres } from './infra/postgres.ts';

const banco = abrir(1);
banco.on('error', () => {});
const fila = filaNoPostgres(banco);
let saindo = false;
process.on('SIGTERM', () => { saindo = true; }); // termina a rodada, que dura menos de um segundo

while (!saindo) {
  try {
    // 100 ms por etiqueta: o tempo de uma impressora, imitado
    if ((await embalar(fila, () => esperar(100))) === 0) await esperar(500);
  } catch (erro) {
    console.log(JSON.stringify({ nivel: 'erro', erro: String(erro) }));
    await esperar(1000);
  }
}
await banco.end();
```

```yaml piao/base/embalador.yaml
apiVersion: apps/v1
kind: Deployment
metadata: { name: embalador, labels: { app.kubernetes.io/component: programa } }
spec:
  selector: { matchLabels: { app: embalador } }
  template:
    metadata: { labels: { app: embalador, usa-banco: "sim" } }
    spec:
      priorityClassName: bastidor
      automountServiceAccountToken: false
      terminationGracePeriodSeconds: 10
      securityContext: { runAsNonRoot: true, runAsUser: 1000, seccompProfile: { type: RuntimeDefault } }
      containers:
        - name: embalador
          image: piao/loja # a mesma imagem, em outro papel
          command: [node, src/embalador.ts]
          env: [{ name: BANCO_HOST, value: banco }]
          envFrom: [{ secretRef: { name: banco-embalador } }]
          resources: { requests: { cpu: 150m, memory: 56Mi }, limits: { memory: 128Mi } }
          securityContext: { allowPrivilegeEscalation: false, readOnlyRootFilesystem: true, capabilities: { drop: [ALL] } }
```

Ele não gasta processador, só espera a impressora. Escalar por CPU nunca o acordaria. O KEDA pergunta ao banco **quantas compras esperam** e mantém um embalador para cada cem. Sem fila, desliga todos.

A compra pega fica invisível por 20 segundos. Se o embalador morrer com ela na mão, o prazo vence e outro a pega.

## Quando não cabe todo mundo

As três máquinas do laboratório não comportam 10 lojas e 6 embaladores. Quem decide é a prioridade:

```yaml cluster/plataforma/prioridades.yaml
apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata: { name: venda }
value: 1000
description: Se parar, o cliente não compra
---
apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata: { name: bastidor }
value: 100
description: Pode esperar alguns minutos. Cede o lugar à venda
```

Pusemos 12 mil pacotes na fila e, com os seis embaladores trabalhando, pedimos dez lojas:

```text
antes          3 lojas de pé     6 embaladores de pé
4 s depois    10 lojas de pé     3 embaladores de pé, 3 na sala de espera (Pending)
```

O Kubernetes **desligou** três embaladores para as lojas entrarem. Os pacotes deles voltaram para a fila sozinhos, quando o prazo de 20 segundos venceu. Quem comprou espera a etiqueta um pouco mais. Quem está comprando não percebe.

> [!nao] Escrever `replicas` no arquivo da loja
>
> Toda publicação voltaria ao número do arquivo, no meio do pico. O escalador é o único dono desse número, e por isso ele não aparece no Deployment.

> [!atencao] Ligar cópia não é ligar máquina
>
> Aqui as máquinas já estavam lá. Numa nuvem, se faltar lugar, o [autoscaler de máquinas](/conceitos/autoscaling-de-nodes) leva mais um ou dois minutos. Para pico com hora marcada, chame as máquinas antes também, ou guarde lugar com [Pods de reserva](/conceitos/prioridade-e-preempcao).
