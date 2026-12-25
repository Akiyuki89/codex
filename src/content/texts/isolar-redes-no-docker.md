```animacao
redes-separadas
```

```yaml compose.yaml
services:
  proxy:
    image: caddy:2-alpine
    ports: ["80:80", "443:443"]
    networks: [frente]

  api:
    image: minha-api
    networks: [frente, fundo]

  db:
    image: postgres:18
    networks: [fundo]

networks:
  frente:
  fundo:
    internal: true
```

- **`proxy`:** só vê a `api`.
- **`api`:** está nas duas, e é a única ponte.
- **`db`:** só vê a `api`. Não publica porta e não sai para a internet.

## Conferir

```bash
docker compose exec proxy wget -T 3 -qO- http://db:5432
# wget: bad address 'db:5432'
```

O proxy nem consegue **descobrir o endereço** do banco.

> [!atencao] `internal` corta a saída
>
> É ótimo para o banco. Mas, se a API estiver **só** na rede interna, ela não chama o gateway de pagamento. Coloque-a também em uma rede com saída.

> [!dominio]
>
> Rede não substitui senha. As duas juntas é que dão trabalho a quem invade.
