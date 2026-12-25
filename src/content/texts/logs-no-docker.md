```fluxo
Aplicação escreve em stdout e stderr
O Docker captura
O driver de log guarda ou envia
docker logs lê
```

```bash
docker logs -f --tail 100 api
docker logs --since 15m api
docker logs --since 2026-12-25T10:00 --until 2026-12-25T10:30 api
docker logs api 2>&1 | grep ERRO
```

> [!atencao] O `grep` que não acha nada
>
> Erros costumam ir para o `stderr`. O `2>&1` junta os dois.

## O disco que encheu sozinho

```animacao
rotacao-de-logs
```

O driver padrão, `json-file`, cresce **sem limite**. Troque no [daemon.json](/conceitos/daemon-json), para todos, ou em um só:

```yaml compose.yaml
services:
  api:
    logging:
      driver: local
      options: { max-size: 10m, max-file: "3" }
```

Quem está ocupando espaço agora?

```bash
sudo du -sh /var/lib/docker/containers/* | sort -h | tail -5
```

> [!nao] Apagar o arquivo de log à mão
>
> O Docker continua com ele aberto, e o espaço não volta. Se precisar liberar já, use `sudo truncate -s 0 ARQUIVO`. E então configure a rotação.

## Log vazio?

- **A aplicação grava em arquivo:** mude para a saída padrão.
- **Python:** falta `PYTHONUNBUFFERED=1`.
- **O driver envia para fora:** o `docker logs` mostra só uma cópia local recente.

## Em produção

Um agente, como o Fluent Bit, o Alloy ou o Vector, lê os logs de todos os containers e manda para o Loki, o CloudWatch ou o Elasticsearch. Escreva em JSON, com um identificador por pedido, para conseguir procurar depois.
