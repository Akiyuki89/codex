> [!analogia] O alarme do carro
>
> Se toca com o vento, **ninguém mais olha pela janela**. Um dia é ladrão, e ninguém olha também.

| Acorda alguém | Vira tarefa para amanhã | Só no gráfico |
| --- | --- | --- |
| Clientes recebendo erro | Disco cheio em 4 dias | CPU em 80% |
| Pagamento parado | Certificado vence em 14 dias | Um pod reiniciou uma vez |
| O cluster não aceita comando | Réplica atrasada | Uma máquina trocada |

## Os que todo cluster deveria ter

```promql
# Pods que ninguém consegue pôr de pé, por 15 min
kube_pod_status_phase{phase="Pending"} > 0

# Deployment com réplica faltando, por 15 min
kube_deployment_status_replicas_available < kube_deployment_spec_replicas

# Disco persistente com menos de 10% livre
kubelet_volume_stats_available_bytes / kubelet_volume_stats_capacity_bytes < 0.10

# Máquina fora
kube_node_status_condition{condition="Ready",status="true"} == 0

# CronJob sem sucesso há mais de 25 h
time() - kube_cronjob_status_last_successful_time > 90000
```

## Runbook de uma página

```text
# ApiComErros

**O cliente vê:** erro ao abrir o carrinho.
**Primeiro olhe:** houve deploy na última hora? → `rollout undo`
**Depois:** o banco responde? → painel "Banco"
**Se nada disso:** chame quem cuida de pagamentos
```

> [!dominio]
>
> Escreva para a pessoa que foi acordada às três da manhã, está com sono e **não conhece esse serviço**.

> [!sim] Depois, um registro sem culpado
>
> O que aconteceu, por que as defesas não pegaram e o que muda. "Fulano errou" não é causa: a causa é o sistema ter deixado.
