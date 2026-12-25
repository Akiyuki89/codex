O Docker não apaga quase nada sozinho. Imagens antigas, containers parados e cache vão se acumulando, até o dia do `no space left on device`.

## Primeiro, olhe

```bash
docker system df       # resumo
docker system df -v    # item por item
```

```text Exemplo
TYPE            TOTAL     ACTIVE    SIZE      RECLAIMABLE
Images          24        5         9.2GB     6.8GB (73%)
Containers      8         4         120MB     95MB (79%)
Local Volumes   11        3         2.1GB     1.4GB (66%)
Build Cache     143       0         7.5GB     7.5GB
```

## Do mais seguro ao mais arriscado

| Comando | Apaga | Risco |
| --- | --- | --- |
| `docker container prune` | Containers parados | Perde o que estava só dentro deles |
| `docker image prune` | Imagens sem nome | Baixo |
| `docker builder prune` | Cache de build | Só deixa o próximo build lento |
| `docker image prune -a` | Toda imagem sem container | Vai baixar ou construir de novo |
| `docker volume prune` | Volumes **anônimos** sem uso | Médio |
| `docker volume prune -a` | **Todo** volume sem uso | **Dados perdidos** |

> [!dominio]
>
> Imagem se baixa de novo. Cache se refaz. **Volume apagado não volta.**

## Limpar só o que é velho

```bash
docker image prune -a --filter "until=720h"   # mais de 30 dias
docker builder prune --max-used-space 5GB
```

> [!nao] `docker system prune -a --volumes` por reflexo
>
> É o comando mais copiado da internet. Ele apaga containers parados, **todas** as imagens sem uso, redes, cache e volumes anônimos, em **todos** os seus projetos. Volumes com nome escapam, mas só nas versões atuais.

> [!atencao] "Sem uso" é sem nenhum container
>
> Um volume de banco fica "sem uso" no momento em que você faz `docker compose down`. O `volume prune -a` rodado logo depois leva o banco junto.

## O log também enche o disco

Os logs não aparecem no `docker system df`. Se a conta não fecha, olhe em [Logs no Docker](/conceitos/logs-no-docker).
