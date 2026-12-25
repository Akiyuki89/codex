```bash
docker build -t minha-api .
#                         └── este ponto é o contexto
```

> [!definicao]
>
> O **build context** é a pasta que você entrega para o build. O `COPY` só pega o que está nela.

```animacao
contexto-do-build
```

## O `.dockerignore`

Fica na raiz do contexto e funciona parecido com o `.gitignore`.

```text .dockerignore
.git
node_modules
dist
coverage
*.log
.env*
!.env.example
Dockerfile
compose*.yaml
```

- **`node_modules`:** a sua foi instalada para o **seu** sistema. A do container precisa ser a dele.
- **`.git`:** é grande e muda a cada commit, o que quebra o cache.
- **`.env*`:** é onde moram as senhas.

> [!nao] Esquecer o `.dockerignore` com `COPY . .`
>
> É o jeito mais comum de publicar um `.env` sem querer: ele vai para dentro da imagem, e a imagem vai para o registry.

## Quando o arquivo não é encontrado

```text
ERROR: failed to compute cache key: "/shared": not found
```

O caminho do `COPY` começa no **contexto**, e não na pasta do Dockerfile. E `COPY ../shared .` não sai do contexto.

Em um monorepo, o contexto é a raiz, e o `-f` aponta o Dockerfile:

```bash
docker build -f apps/api/Dockerfile -t minha-api .
```

> [!sim] Um `.dockerignore` por Dockerfile
>
> Se existir `apps/api/Dockerfile.dockerignore`, ele vale para aquele Dockerfile no lugar do da raiz.
