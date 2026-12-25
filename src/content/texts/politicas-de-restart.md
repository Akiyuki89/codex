## Qual usar

| Política | Volta se falhar? | Volta depois do reboot? | Use em |
| --- | --- | --- | --- |
| `no` | Não | Não | Testes. É o padrão |
| `on-failure:5` | Sim, até 5 vezes | Só se tinha saído com erro | Tarefas |
| `always` | Sim | Sim, mesmo que você tenha parado | Raro |
| `unless-stopped` | Sim | Sim, menos se você parou | **Servidores** |

```bash
docker run -d --restart unless-stopped --name api minha-api
docker update --restart unless-stopped api    # em um que já existe
```

```yaml compose.yaml
services:
  api:
    image: minha-api
    restart: unless-stopped
```

```animacao
reinicio-automatico
```

## O que ela não faz

O Docker espera cada vez mais entre as tentativas: 100 ms, 200 ms, 400 ms, até o máximo de 1 minuto.

> [!atencao] Reiniciar não conserta
>
> Falta uma variável? Ele morre e volta para sempre, e o `docker ps` mostra `Restarting (1)`. Leia o motivo com `docker logs`, em vez de esperar.

> [!atencao] `unhealthy` não reinicia
>
> A política só reage quando o processo **termina**. Um container travado, mas vivo, fica lá. Quem troca container doente é o orquestrador: Swarm, ECS ou Kubernetes.

> [!sim] O Docker precisa iniciar junto
>
> Nada disso adianta se o próprio Docker não sobe com a máquina: `sudo systemctl enable docker`.
