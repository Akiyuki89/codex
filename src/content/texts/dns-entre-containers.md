```animacao
dns-por-nome
```

O Docker responde às consultas dentro do container, no endereço `127.0.0.11`. Nomes que ele não conhece são repassados ao DNS da máquina.

```bash
docker network create loja
docker run -d --name db --network loja -e POSTGRES_PASSWORD=dev postgres:18
docker run --rm --network loja alpine nslookup db
```

No Compose, o nome é o do **serviço**:

```yaml compose.yaml
services:
  api:
    environment:
      DATABASE_URL: postgres://app:dev@db:5432/loja
  db:
    image: postgres:18
```

## Mais de um nome

```bash
docker network connect --alias banco loja db
```

Agora `db` e `banco` levam ao mesmo lugar. Se vários containers têm o mesmo alias, o DNS devolve todos os endereços.

## Quando não resolve

`bad address`, `ENOTFOUND`, `could not translate host name`: o nome não existe **naquela rede**.

- **Rede padrão:** ela não tem DNS por nome.
- **Redes diferentes:** confira com `docker network inspect loja`.
- **Container parado:** quem não está no ar some do DNS.

> [!atencao] Quem guarda o IP se dá mal
>
> O Nginx resolve o nome **uma vez**, ao iniciar. Se a API for recriada com outro IP, ele devolve 502. Recarregue o Nginx ou use `resolver 127.0.0.11`.
