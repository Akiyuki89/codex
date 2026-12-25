> [!analogia] O despertador
>
> Ele toca na hora. Se faltou luz, pode não tocar. E ele não sabe se você já levantou.

```yaml
apiVersion: batch/v1
kind: CronJob
metadata:
  name: fechar-caixa
  namespace: loja
spec:
  schedule: "0 3 * * *"
  timeZone: America/Sao_Paulo
  concurrencyPolicy: Forbid          # não atropela o anterior
  startingDeadlineSeconds: 600       # até 10 min de atraso, ainda vale
  successfulJobsHistoryLimit: 3
  failedJobsHistoryLimit: 3
  jobTemplate:
    spec:
      backoffLimit: 2
      template:
        spec:
          restartPolicy: Never
          containers:
            - name: fechar
              image: ghcr.io/loja/api:1.4.0
              command: ["node", "dist/fechar-caixa.js"]
```

## E se o anterior ainda estiver rodando?

| `concurrencyPolicy` | Faz |
| --- | --- |
| **Allow** | Começa outro junto. É o padrão |
| **Forbid** | Pula este horário |
| **Replace** | Mata o anterior e começa |

## Testar sem esperar as 3h

```bash
kubectl create job fechar-agora --from=cronjob/fechar-caixa
kubectl patch cronjob fechar-caixa -p '{"spec":{"suspend":true}}'   # pausar
```

> [!atencao] Ninguém avisa que não rodou
>
> CronJob que falha em silêncio é descoberto no fim do mês. Crie um alerta para "a última execução com sucesso tem mais de 25 horas".

> [!dominio]
>
> A agenda é uma promessa de "aproximadamente uma vez". Quem garante o resultado certo é a tarefa.
