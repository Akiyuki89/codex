> [!analogia] A equipe de mudança
>
> Contratou para levar 10 caixas. Foram as 10? Acabou. Uma caiu? Alguém volta e leva de novo.

```yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: importar-catalogo
  namespace: loja
spec:
  completions: 10                  # 10 partes
  parallelism: 3                   # 3 por vez
  completionMode: Indexed          # cada pod sabe qual é a sua parte
  backoffLimit: 4                  # desiste depois de 4 falhas
  activeDeadlineSeconds: 1800      # ou depois de 30 minutos
  ttlSecondsAfterFinished: 86400   # some um dia depois
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: importar
          image: ghcr.io/loja/api:1.4.0
          command: ["node", "dist/importar.js"]
```

No modo `Indexed`, cada pod recebe a variável `JOB_COMPLETION_INDEX`, de 0 a 9. Com ela, cada um pega a sua fatia.

```bash
kubectl create job teste --image=busybox:1.37 -- echo oi
kubectl logs job/importar-catalogo
kubectl wait --for=condition=complete job/importar-catalogo --timeout=30m
```

## Never ou OnFailure?

- **Never:** cada falha cria um pod novo, e os logs das falhas ficam guardados. Melhor para investigar.
- **OnFailure:** reinicia no mesmo pod. Mais econômico.

> [!atencao] Pode rodar duas vezes
>
> Se o node sumir no meio, outro pod começa do zero. Cobrar um cartão ou mandar um e-mail precisa ser [idempotente](/conceitos/idempotencia).

> [!nao] Mudar um Job que já existe
>
> O molde do pod é imutável. Apague e crie de novo, ou use um nome novo a cada execução.
