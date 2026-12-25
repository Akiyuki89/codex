O `docker build` de hoje já é o **BuildKit**. O **Buildx** é o comando com as opções avançadas.

```bash
docker buildx version
docker buildx ls        # os builders que você tem
docker buildx du        # quanto o cache ocupa
```

## Por que ele é rápido

Ele lê o Dockerfile inteiro, monta um grafo do que depende do quê e trabalha **em paralelo**.

```ramos
FROM node AS base
deps: npm ci
build: compila
lint: em paralelo com o build
docs: ninguém usa, então é pulado
```

E ainda:

- **Cache mounts:** uma pasta que sobrevive entre builds. Veja [Cache de build](/conceitos/cache-de-build).
- **Secrets:** uma senha usada sem ficar gravada.
- **Várias plataformas:** `amd64` e `arm64` em um comando só.
- **Atestados:** a imagem leva a prova de como foi feita.

## Os drivers

O **driver** diz onde o build acontece.

| Driver | Onde roda | Quando |
| --- | --- | --- |
| `docker` | Dentro do daemon | O padrão. Basta no dia a dia |
| `docker-container` | Em um container próprio | CI, mais tipos de cache, várias plataformas |
| `remote` | Em outra máquina | Um servidor de build do time |
| `kubernetes` | Em pods | Times que já têm cluster |

```bash
docker buildx create --name meu-builder --driver docker-container --use
docker buildx build --load -t minha-api .
docker buildx use default      # volta ao padrão
docker buildx rm meu-builder
```

> [!atencao] "Cadê a minha imagem?"
>
> Com o `docker-container`, o resultado fica no cache do builder, e não na sua lista de imagens. Use `--load` para trazer, ou `--push` para enviar ao registry.

## Quando o build falha

```bash
docker build --progress=plain .               # a saída inteira
docker build --no-cache-filter build .        # refaz só o estágio "build"
docker build --target build -t investigar .   # para antes do erro
docker run --rm -it investigar sh
```

> [!sim] Arquivo em vez de imagem
>
> `docker build --target build -o saida .` copia o resultado do estágio para a pasta `saida`, sem criar imagem. Bom para compilar sem instalar o compilador.
