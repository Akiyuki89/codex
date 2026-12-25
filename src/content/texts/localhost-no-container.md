```text
Error: connect ECONNREFUSED 127.0.0.1:5432
```

O banco está no ar, a porta está certa, e a API não conecta. Por quê?

```animacao
quem-e-localhost
```

> [!dominio]
>
> `localhost` quer dizer "**esta** rede aqui". Quem pergunta é o container, então a resposta é o próprio container.

## Qual endereço usar

| De | Para | Endereço |
| --- | --- | --- |
| Seu navegador | Container com `-p 3000:3000` | `localhost:3000` |
| Container | Outro container da mesma rede | `db:5432` |
| Container | Programa na sua máquina | `host.docker.internal:5432` |
| Container | Ele mesmo | `localhost` |

> [!atencao] A porta interna, e não a publicada
>
> Com `-p 5433:5432`, quem está fora usa 5433. Outro container usa `db:5432`, porque não passa pela porta publicada.

## No Linux

O `host.docker.internal` já existe no Docker Desktop. No Docker Engine, você pede:

```bash
docker run --add-host host.docker.internal:host-gateway minha-api
```

```yaml compose.yaml
services:
  api:
    extra_hosts:
      - "host.docker.internal:host-gateway"
```

O programa da máquina precisa aceitar conexões vindas da rede do Docker, e não só de `127.0.0.1`.

> [!atencao] E o código que roda no navegador?
>
> O JavaScript do front-end roda **na máquina de quem visita**, fora do Docker. Ele não conhece o nome `api`. Para ele, vale o endereço público.
