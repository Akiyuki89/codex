## Dependências

```yaml Chart.yaml
apiVersion: v2
name: loja
version: 0.4.0
dependencies:
  - name: redis
    version: "~2.1.0"
    repository: oci://ghcr.io/loja/charts
    condition: redis.enabled        # liga e desliga nos values
```

```bash
helm dependency update ./loja       # baixa e grava o Chart.lock
helm dependency build ./loja        # no CI: usa o que está no lock
```

As opções do filho ficam sob o nome dele: `redis.replicas: 1`.

> [!nao] O banco de produção como subchart
>
> Um `helm uninstall` da aplicação leva o banco junto. Dado tem vida própria: instale separado.

## Hooks

> [!analogia]
>
> São os avisos na agenda: "**antes** de trocar a peça, desligue a água". O Helm para, espera terminar e continua.

```yaml templates/migration.yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: {{ .Release.Name }}-migration
  annotations:
    helm.sh/hook: pre-upgrade,pre-install
    helm.sh/hook-weight: "0"
    helm.sh/hook-delete-policy: before-hook-creation,hook-succeeded
spec:
  backoffLimit: 0
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: migration
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag }}"
          command: ["npm", "run", "migrate"]
```

Falhou? O upgrade para, e a versão antiga continua no ar.

> [!atencao] No `pre-install`, nada existe ainda
>
> O ConfigMap e o Secret do chart ainda não foram criados. O Job só enxerga o que já estava lá.

## Publicar

```bash
helm package ./loja
helm registry login ghcr.io
helm push loja-0.4.0.tgz oci://ghcr.io/loja/charts
helm test minha -n loja                 # roda os pods de teste do chart
```

> [!sim] Mudou o chart, mudou a versão
>
> `version` segue o semver do **pacote**. Republicar a mesma versão com outro conteúdo é a receita para dois clusters "iguais" se comportarem diferente.
