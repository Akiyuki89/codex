Muita ferramenta pede isto:

```yaml
volumes:
  - /var/run/docker.sock:/var/run/docker.sock
```

Parece um arquivo qualquer. É o **controle remoto** do Docker, que roda como root.

```animacao
chave-da-maquina
```

De dentro desse container, basta pedir ao Docker um **novo** container com o disco inteiro da máquina montado. Pronto: root no servidor.

> [!nao] "Mas eu montei com `:ro`"
>
> Isso impede apagar o arquivo do socket. Não impede de **mandar pedidos** por ele.

## Se a ferramenta precisa mesmo

Coloque um *socket proxy* no meio. Ele deixa passar só o que você liberar:

```yaml compose.yaml
services:
  socket-proxy:
    image: tecnativa/docker-socket-proxy
    environment:
      CONTAINERS: 1      # permite consultar containers
      POST: 0            # recusa qualquer mudança
    volumes: ["/var/run/docker.sock:/var/run/docker.sock:ro"]
    networks: [socket]

  traefik:
    image: traefik:3
    command: ["--providers.docker.endpoint=tcp://socket-proxy:2375"]
    networks: [socket, frente]

networks:
  frente:
  socket:
    internal: true
```

## No CI

- **Construir imagens:** use o Buildx com um builder próprio, ou o BuildKit rootless.
- **Docker dentro do Docker (`dind`):** pede `--privileged`. Só em uma máquina descartável.
- **Runner do GitHub:** já é uma máquina virtual que some no fim. Ali, tudo bem.

> [!atencao] A porta 2375
>
> É a mesma API, aberta na rede, sem senha. Máquinas com ela exposta são invadidas em pouco tempo, quase sempre para minerar criptomoeda. Para acesso remoto, use [SSH](/conceitos/docker-contexts).
