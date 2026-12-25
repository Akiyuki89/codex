```arvore
loja/
├── Chart.yaml            (nome e versão do pacote)
├── values.yaml           (as opções, com o padrão)
├── values.schema.json    (o que é aceito em cada opção)
└── templates/
    ├── _helpers.tpl      (pedaços reaproveitados)
    ├── deployment.yaml
    ├── service.yaml
    └── NOTES.txt         (o que aparece depois de instalar)
```

```yaml Chart.yaml
apiVersion: v2
name: loja
version: 0.3.0          # a versão do pacote
appVersion: "1.4.0"     # a versão da aplicação
```

```yaml values.yaml
replicas: 2
image:
  repository: ghcr.io/loja/api
  tag: ""               # vazio usa a appVersion
resources:
  requests: { cpu: 100m, memory: 256Mi }
  limits: { memory: 256Mi }
```

```yaml templates/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Release.Name }}
spec:
  replicas: {{ .Values.replicas }}
  selector:
    matchLabels:
      app.kubernetes.io/instance: {{ .Release.Name }}
  template:
    metadata:
      labels:
        app.kubernetes.io/instance: {{ .Release.Name }}
    spec:
      containers:
        - name: api
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag | default .Chart.AppVersion }}"
          resources:
            {{- toYaml .Values.resources | nindent 12 }}
```

## Ver antes de instalar

```bash
helm lint ./loja
helm template minha ./loja                      # só imprime
helm upgrade --install minha ./loja -n loja --dry-run=server
helm upgrade --install minha ./loja -n loja --set replicas=3
```

> [!analogia]
>
> `helm template` é a **prévia de impressão**. Custa um segundo e economiza papel.

> [!nao] Uma opção para cada campo
>
> Um `values.yaml` de 600 linhas é o Kubernetes inteiro com outro nome. Exponha o que muda: imagem, réplicas, recursos, endereço.

> [!sim] `helm create loja`
>
> Gera um chart completo de exemplo. Bom para estudar. Para usar, apague o que não precisa.
