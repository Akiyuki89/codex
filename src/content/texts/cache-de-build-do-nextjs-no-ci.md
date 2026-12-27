> [!definicao]
>
> O **CI** (*integração contínua*) é a máquina que testa e constrói o projeto a cada envio. Ela começa **vazia** toda vez. O cache de build guarda a pasta `.next/cache` para a próxima vez não partir do zero.

> [!analogia] O quebra-cabeça na mesa de jantar
>
> Toda noite, vocês montam um pedaço, desmontam para jantar e recomeçam no dia seguinte. Até alguém ter a ideia de montar **sobre uma tábua**. Agora a tábua sai e volta, com tudo no lugar. O `.next/cache` é a tábua.

```animacao
quebra-cabeca-na-tabua-nextjs
```

## O aviso que você já viu

Quando roda em um CI sem o cache, o Next.js avisa: **No Cache Detected**. Não é um erro. Ele só diz que o build vai demorar mais do que precisava.

## GitHub Actions

```yaml .github/workflows/site.yml
name: site
on: [push]

jobs:
  construir:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7

      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm

      - uses: actions/cache@v6
        with:
          path: .next/cache
          key: next-${{ runner.os }}-${{ hashFiles('package-lock.json') }}-${{ hashFiles('**/*.ts', '**/*.tsx', '**/*.css') }}
          restore-keys: |
            next-${{ runner.os }}-${{ hashFiles('package-lock.json') }}-

      - run: npm ci
      - run: npm run lint
      - run: npm run build
```

A **`key`** é o nome da caixa. Ela mistura os pacotes e o código: qualquer mudança cria uma caixa nova. O **`restore-keys`** é o plano B: se não existe a caixa exata, pegue a mais recente com os **mesmos pacotes**. É ele que faz o cache valer, porque o código sempre muda um pouco.

O `lint` tem o próprio passo, porque o `next build` não o roda mais.

## Outros lugares

| Onde | O que guardar |
| --- | --- |
| Vercel | Nada a fazer |
| GitLab CI | `cache.paths` com `.next/cache/` |
| CircleCI | `save_cache` com `./.next/cache` |
| Docker | Uma montagem de cache no `RUN` |

No Docker, cada build começa de uma camada limpa. A montagem de cache guarda a pasta fora da imagem:

```dockerfile
RUN --mount=type=cache,target=/app/.next/cache npm run build
```

O resto da receita está em [Dockerfile para Next.js](/conceitos/dockerfile-para-nextjs).

## Confira que funciona

Rode o build duas vezes no seu computador e compare o tempo de compilação. Depois, apague `.next/cache` e rode de novo. A diferença é o que o seu CI ganha. No registro do GitHub Actions, o passo do cache diz se achou a caixa.

## Erro comum: guardar a pasta .next inteira

Parece melhor guardar tudo. Só que `.next/server` e `.next/static` são o **resultado** do build, e um arquivo velho ali pode ir ao ar por engano. Guarde apenas `.next/cache`.

> [!atencao] Se nunca vai guardar, desligue
>
> Escrever um cache que ninguém lê também gasta tempo. Em um CI sem onde guardar a pasta, use `experimental: { turbopackFileSystemCacheForBuild: false }` no `next.config.ts`.
