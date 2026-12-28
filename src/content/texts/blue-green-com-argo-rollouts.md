> [!definicao]
>
> **Blue/green** (azul e verde) é publicar a versão nova **completa, ao lado** da antiga, testar sem público e então **virar todo o tráfego** de uma vez.

> [!analogia] O palco giratório
>
> No teatro, enquanto a cena um acontece, a equipe monta a cena dois **atrás**, no mesmo palco redondo. O diretor vai lá, confere os móveis, a luz. Está certo? O palco **gira**, e o público vê a cena nova inteira, sem martelo batendo. Se faltou algo, ele gira de volta.

```animacao
palco-giratorio-argocd
```

## O Rollout

```yaml rollout.yaml
apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: vitrine
spec:
  replicas: 2
  selector:
    matchLabels:
      app: vitrine
  template:
    metadata:
      labels:
        app: vitrine
    spec:
      containers:
        - name: vitrine
          image: ghcr.io/stefanprodan/podinfo:7.0.0
          ports:
            - containerPort: 9898
          readinessProbe:
            httpGet:
              path: /readyz
              port: 9898
          resources:
            requests:
              cpu: 10m
              memory: 32Mi
  strategy:
    blueGreen:
      activeService: vitrine
      previewService: vitrine-previa
      autoPromotionEnabled: false
      scaleDownDelaySeconds: 60
```

- `activeService` é o Service do público.
- `previewService` é o Service de quem vai testar.
- `autoPromotionEnabled: false` faz ele **esperar você**. Sem essa linha, ele vira sozinho assim que as cópias ficam prontas.
- `scaleDownDelaySeconds` é quanto tempo a antiga fica ligada depois da troca. O padrão é 30 segundos.

## Os dois Services

Eles nascem iguais, com o mesmo seletor:

```yaml services.yaml
apiVersion: v1
kind: Service
metadata:
  name: vitrine
spec:
  selector:
    app: vitrine
  ports:
    - port: 80
      targetPort: 9898
---
apiVersion: v1
kind: Service
metadata:
  name: vitrine-previa
spec:
  selector:
    app: vitrine
  ports:
    - port: 80
      targetPort: 9898
```

Quem separa um do outro é o Argo Rollouts: ele acrescenta ao seletor um código que identifica cada versão. O Argo CD não reclama dessa mudança, porque esse campo extra não está no Git.

## Publicar a 7.1.0

Mude a imagem no Git e faça o push. Veja o andamento:

```bash
kubectl argo rollouts get rollout vitrine -n azulverde
```

```text
Name:            vitrine
Status:          ॥ Paused
Message:         BlueGreenPause
Strategy:        BlueGreen
Images:          ghcr.io/stefanprodan/podinfo:7.0.0 (stable, active)
                 ghcr.io/stefanprodan/podinfo:7.1.0 (preview)
Replicas:
  Desired:       2
  Current:       4

NAME                                 KIND        STATUS     AGE  INFO
⟳ vitrine                            Rollout     ॥ Paused   28s
├──# revision:2
│  └──⧉ vitrine-78964b458c           ReplicaSet  ✔ Healthy  15s  preview
│     ├──□ vitrine-78964b458c-5b7p8  Pod         ✔ Running  15s  ready:1/1
│     └──□ vitrine-78964b458c-7564f  Pod         ✔ Running  15s  ready:1/1
└──# revision:1
   └──⧉ vitrine-69b4475548           ReplicaSet  ✔ Healthy  28s  stable,active
```

Quatro cópias, para um pedido de duas. É o preço do palco duplo.

Pergunte a versão a cada Service, de dentro do cluster:

```text
vitrine          "version": "7.0.0",
vitrine-previa   "version": "7.1.0",
```

O público segue na 7.0.0. Você testa a 7.1.0, **no ambiente de verdade**, sem ninguém ver.

Na tela do Argo CD, a aplicação fica `Synced` e `Suspended`: o Git foi aplicado, e o Rollout espera uma decisão.

## Decidir

```bash
kubectl argo rollouts promote vitrine -n azulverde
kubectl argo rollouts abort vitrine -n azulverde
```

`promote` gira o palco. `abort` desmonta a cena nova. Depois de um `abort`, reverta também o commit: o Git ainda pede a versão rejeitada, e a aplicação aparece como `Degraded` até os dois concordarem.

O botão também existe na tela do Argo CD, no menu do Rollout.

## Quando usar

> [!sim] Quando duas versões não podem atender juntas
>
> Um sistema em que metade das pessoas veria uma tela e metade veria outra, ou um protocolo que mudou.

> [!nao] Com o cluster já cheio
>
> Durante a troca você precisa do dobro. Se não couber, a versão nova fica `Pending`. O campo `previewReplicaCount: 1` sobe só uma cópia para o teste e completa antes de virar.

> [!atencao] O banco é um só
>
> As duas versões compartilham o mesmo banco. Se a nova apaga uma coluna ao ligar, a antiga, que ainda atende o público, cai na hora, antes de qualquer promoção. A mudança no banco precisa servir às duas.
