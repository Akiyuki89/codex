## O básico

```bash
docker pull nginx:alpine       # baixa
docker image ls                # lista
docker image ls --tree         # abre por plataforma
docker image inspect nginx:alpine
docker rmi nginx:alpine        # remove
```

O `run` já faz o `pull` quando a imagem não está na máquina. Mas atenção: se ela **já está**, ele não procura uma versão mais nova. Para forçar:

```bash
docker run --pull always --rm nginx:alpine nginx -v
```

## Dar outro nome

```bash
docker tag minha-api:1.4.0 ghcr.io/minha-org/minha-api:1.4.0
```

Nada é copiado. São dois nomes para a mesma imagem. Por isso, remover um deles só tira o nome (`Untagged`); os arquivos saem quando o último nome sair.

## De onde vem o tamanho

```bash
docker history nginx:alpine
```

Cada linha é uma instrução do Dockerfile, com o tamanho que ela somou. É o primeiro lugar para olhar quando a imagem ficou grande.

## Levar para uma máquina sem internet

```bash
docker save minha-api:1.4.0 | gzip > minha-api.tar.gz
# do outro lado
gunzip -c minha-api.tar.gz | docker load
```

| | Leva | Mantém camadas e CMD? |
| --- | --- | --- |
| `save` e `load` | Uma **imagem** | Sim |
| `export` e `import` | Os arquivos de um **container** | Não |

> [!sim] Quase sempre você quer `save`
>
> O `export` achata tudo em uma camada só e perde `CMD`, `ENV` e `USER`. Serve para tirar os arquivos de um container, e não para distribuir a aplicação.
