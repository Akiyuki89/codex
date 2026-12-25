## 1. Cache de camadas

Já vem ligado. Uma instrução é reaproveitada se **ela** e **tudo antes dela** não mudaram.

- **No `COPY`:** o que conta é o conteúdo dos arquivos.
- **No `RUN`:** o que conta é o **texto** do comando.

> [!atencao] `RUN apt-get update` não vê o mundo mudar
>
> O texto é igual ao de ontem, então o Docker usa o resultado de ontem. Por isso existe `--no-cache`, e por isso as imagens precisam ser reconstruídas do zero de tempos em tempos: `docker build --pull --no-cache .`

## 2. Cache mount

Quando o `package-lock.json` muda, o `npm ci` roda de novo e baixa **tudo**. Com o cache mount, ele baixa só o que falta.

```animacao
cache-mount
```

```dockerfile
RUN --mount=type=cache,target=/root/.npm npm ci
```

A pasta fica no builder e **não entra na imagem**. Cada ferramenta tem a sua:

| Ferramenta | Pasta |
| --- | --- |
| npm | `/root/.npm` |
| pnpm | A que `pnpm store path` mostrar |
| pip | `/root/.cache/pip` |
| Go | `/go/pkg/mod` e `/root/.cache/go-build` |
| Maven | `/root/.m2` |
| Next.js | `/app/.next/cache` |

## 3. Cache do CI

Cada execução do CI começa em uma máquina limpa. Sem ajuda, todo build é do zero.

```bash
docker buildx build \
  --cache-from type=registry,ref=ghcr.io/minha-org/api:cache \
  --cache-to   type=registry,ref=ghcr.io/minha-org/api:cache,mode=max \
  -t ghcr.io/minha-org/api:1.4.0 --push .
```

- **`type=registry`:** o cache fica no registry. Serve para qualquer CI.
- **`type=gha`:** fica no cache do GitHub Actions.
- **`type=inline`:** vai dentro da própria imagem. Simples, mas só guarda o estágio final.
- **`mode=max`:** guarda também os estágios intermediários. Quase sempre é o que você quer.

> [!atencao] O cache mount não viaja
>
> O `--cache-to` leva as camadas, e não as pastas do cache mount. Em um CI que começa vazio, quem salva tempo é a **ordem** do Dockerfile.

## Descobrir quem quebrou o cache

Rode o build duas vezes e procure o primeiro passo **sem** `CACHED`:

```bash
docker build --progress=plain . 2>&1 | grep -E 'CACHED|RUN|COPY'
```
