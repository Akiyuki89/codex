> [!definicao]
>
> A instalação aceita ajustes de duas formas: na linha de comando, com `--set`, ou em um **arquivo**. O arquivo pode ser revisado, repetido e comparado, então é o jeito para valer.

> [!analogia] A receita da avó
>
> "Um pouco mais de sal" dito no fogão funciona **uma vez**. Escrito no caderno, qualquer pessoa repete o mesmo bolo no ano que vem, e dá para ver, na margem, quem mudou o quê e quando.

```animacao
receita-no-caderno-istio
```

## O arquivo tem três blocos

```yaml mesh.yaml
apiVersion: install.istio.io/v1alpha1
kind: IstioOperator
spec:
  profile: ambient # o ponto de partida

  components: # 1. as peças: ligar, desligar e dimensionar
    pilot: # o istiod
      k8s:
        resources:
          requests: { cpu: 200m, memory: 512Mi }
        hpaSpec: { minReplicas: 2, maxReplicas: 4 }

  meshConfig: # 2. regras gerais, que valem para o mesh inteiro
    accessLogFile: /dev/stdout
    outboundTrafficPolicy: { mode: REGISTRY_ONLY }

  values: # 3. o ajuste fino, com os mesmos nomes do Helm
    global:
      proxy:
        resources:
          requests: { cpu: 50m, memory: 64Mi }
```

| Bloco | Responde |
| --- | --- |
| `components` | Que peças existem e de que tamanho |
| `meshConfig` | Como o mesh inteiro se comporta |
| `values` | O detalhe que não está nos outros dois |

## Veja o que mudaria

Antes de aplicar, gere os dois lados e compare:

```bash
istioctl manifest generate --set profile=ambient > antes.yaml
istioctl manifest generate -f mesh.yaml > depois.yaml
diff antes.yaml depois.yaml | grep -E '^[<>]' | head -20
```

```text saída
>     accessLogFile: /dev/stdout
>     outboundTrafficPolicy:
>       mode: REGISTRY_ONLY
<               "cpu": "100m",
<               "memory": "128Mi"
>               "cpu": "50m",
>               "memory": "64Mi"
<       "autoscaleMax": 5,
<       "autoscaleMin": 1,
>       "autoscaleMax": 4,
>       "autoscaleMin": 2,
<               "cpu": "100m",
<               "memory": "128Mi"
>               "cpu": "50m",
>               "memory": "64Mi"
>         "accessLogFile": "/dev/stdout",
>         "outboundTrafficPolicy": {
>           "mode": "REGISTRY_ONLY"
>         },
>         "autoscaleMax": 4,
```

Linhas com `<` saem, linhas com `>` entram. Se aparecer algo que você não pediu, pare e entenda antes.

## Aplique

```bash
istioctl install -f mesh.yaml -y
```

```text saída
✔ Istio core installed ⛵️
✔ CNI installed 🪢
✔ Ztunnel installed 🔒
✔ Istiod installed 🧠
✔ Installation completeThe ambient profile has been installed successfully, enjoy Istio without sidecars!
```

```bash
kubectl get deployment istiod -n istio-system
kubectl get hpa -n istio-system
```

```text saída
NAME     READY   UP-TO-DATE   AVAILABLE   AGE
istiod   2/2     2            2           54s
NAME     REFERENCE           TARGETS              MINPODS   MAXPODS   REPLICAS   AGE
istiod   Deployment/istiod   cpu: <unknown>/80%   2         4         2          54s
```

O `<unknown>` aparece porque este cluster de estudo não mede processador (falta o metrics-server). O mesmo comando instala e atualiza. Rodar duas vezes com o mesmo arquivo não muda nada.

## Um arquivo por ambiente

Vários arquivos podem ser somados, da esquerda para a direita. O último ganha:

```bash trecho
istioctl install -f comum.yaml -f producao.yaml
```

```arvore
mesh/
├── comum.yaml      # o que vale em todo lugar
├── teste.yaml      # uma cópia, registros ligados
└── producao.yaml   # três cópias, mais memória
```

> [!nao] Escrever um valor com o nome errado
>
> `values.global.proxy.resource` (sem o "s") pode ser aceito e não fazer nada. Por isso o `diff`: se a linha não apareceu na comparação, o valor não pegou.

> [!atencao] Escreva no caderno
>
> Um arquivo no Git, três blocos, comparar antes de aplicar. A linha com dez `--set` funciona hoje e ninguém lembra dela em seis meses.
