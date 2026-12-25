## Escolha pelo que você quer saber

| Quero | Comando |
| --- | --- |
| Ver o que o programa escreveu | `docker logs -f --tail 100 api` |
| Abrir um terminal lá dentro | `docker exec -it api sh` |
| Ver CPU e memória | `docker stats --no-stream` |
| Ver os processos | `docker top api` |
| Ver as portas publicadas | `docker port api` |
| Ver a configuração inteira | `docker inspect api` |
| Copiar um arquivo para fora | `docker cp api:/app/log.txt .` |
| Ver quais arquivos mudaram | `docker diff api` |
| Acompanhar o que acontece no Docker | `docker events` |
| Esperar terminar e pegar o código de saída | `docker wait api` |

## `run`, `exec` e `attach`

- **`run`:** cria um container **novo**.
- **`exec`:** roda mais um programa em um container **que já está no ar**.
- **`attach`:** gruda o seu terminal no processo **principal**.

> [!atencao] Cuidado com o `attach`
>
> O Ctrl+C vai para o processo principal e pode derrubar a aplicação. Para sair sem derrubar, em um container criado com `-it`, use Ctrl+P e Ctrl+Q. Para olhar, prefira `logs`; para entrar, `exec`.

## Tirar um campo do `inspect`

O `inspect` devolve centenas de linhas. O `--format` pega só o que interessa:

```bash
docker inspect -f '{{.State.Status}}' api
docker inspect -f '{{.State.ExitCode}} {{.State.OOMKilled}}' api
docker inspect -f '{{.RestartCount}}' api
docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' api
docker inspect -f '{{json .Mounts}}' api | jq
```

> [!atencao] O `inspect` mostra as variáveis
>
> Senhas passadas com `-e` aparecem ali, em texto puro. Não cole a saída inteira em um chamado.

## Não tem `sh` na imagem?

Imagens mínimas não trazem shell. Empreste a rede e os processos do container para outra imagem, com ferramentas:

```bash
docker run --rm -it --network container:api --pid container:api alpine sh
```

> [!nao] Consertar com `exec`
>
> Instalar um pacote ou editar um arquivo lá dentro funciona até o próximo deploy, e ninguém vai saber o que foi feito. Investigue com `exec`, e conserte no **Dockerfile**.
