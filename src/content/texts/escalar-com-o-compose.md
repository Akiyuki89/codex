```bash
docker compose up -d --scale api=3
```

```ramos
proxy (portas 80 e 443)
loja-api-1
loja-api-2
loja-api-3
```

## No arquivo

Para deixar fixo:

```yaml compose.yaml
services:
  proxy:
    image: caddy:2-alpine
    ports: ["80:80"]
    volumes: ["./Caddyfile:/etc/caddy/Caddyfile:ro"]

  api:
    image: minha-api
    deploy:
      replicas: 3
```

```text Caddyfile
:80 {
  reverse_proxy {
    dynamic a api 3000
  }
}
```

O `dynamic a` pergunta ao DNS de tempos em tempos e descobre as réplicas novas.

> [!nao] Porta fixa no serviço escalado
>
> Três containers não abrem a mesma `3000` da máquina: `port is already allocated`. Só o proxy publica. O mesmo vale para `container_name`, porque o nome é único.

> [!atencao] A aplicação precisa aceitar
>
> Sessão na memória, arquivo no disco e tarefa agendada se comportam mal com três cópias. Mande a sessão para o Redis e deixe a tarefa em um worker só.

> [!atencao] Não é alta disponibilidade
>
> A máquina caiu, as três caem juntas. Isso protege contra um processo travado, e não contra um servidor fora do ar.
