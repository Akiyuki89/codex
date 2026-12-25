## Listar

```bash
docker ps           # em execução
docker ps -a        # inclusive os parados
docker ps -q        # só os IDs, para usar em outros comandos
docker ps -a --filter status=exited
docker ps --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'
```

## Parar, iniciar e remover

| Comando | O que faz |
| --- | --- |
| `docker stop web` | Pede para encerrar, espera 10 s e então mata |
| `docker stop -t 30 web` | O mesmo, com 30 s de espera |
| `docker kill web` | Mata na hora |
| `docker start web` | Liga de novo, com os mesmos dados |
| `docker restart web` | `stop` e `start` |
| `docker pause web` | Congela os processos. `unpause` descongela |
| `docker rename web site` | Muda o nome |
| `docker rm web` | Apaga um container parado |
| `docker rm -f web` | Mata e apaga |

> [!dominio]
>
> Parar não apaga. Um container parado guarda os arquivos e o nome, e por isso `docker run --name web` reclama que o nome já está em uso.

## `create`, `run` e `start`

- **`create`:** cria, e não inicia.
- **`start`:** inicia um que já existe.
- **`run`:** `create` e `start` juntos. Sempre faz um container **novo**.

> [!nao] Repetir `docker run` achando que reinicia
>
> Cada `run` cria mais um. Depois de uma semana, são quarenta containers parados. Para ligar de novo, use `start`; para testes, use `--rm`.

## Mudar uma opção

Portas, variáveis e volumes são definidos na criação. Para mudar, apague e crie de novo:

```bash
docker rm -f web
docker run -d --name web -p 127.0.0.1:9090:80 nginx:alpine
```

Parece bruto, mas é o jeito certo: container é descartável. O que não pode sumir mora em um [volume](/conceitos/volumes-no-docker).

A exceção é o `docker update`, que muda limites e política de restart sem recriar:

```bash
docker update --memory 512m --memory-swap 512m --restart unless-stopped web
```
