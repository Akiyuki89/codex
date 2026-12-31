> [!definicao]
>
> A Square Cloud **não constrói** o seu projeto. TypeScript precisa virar JavaScript **antes** de viajar.

> [!analogia] O móvel já montado
>
> O caminhão leva o guarda-roupa pronto. O prédio não tem furadeira, e o porteiro não vai montar. Leve montado, ou não serve.

```animacao
movel-ja-montado-square
```

## Passo a passo

```bash
cd api
npm ci
npm run build
```

```properties squarecloud.app
MAIN=dist/main.js
MEMORY=512
VERSION=recommended
DISPLAY_NAME=Recados Nest
SUBDOMAIN=recados-nest
AUTORESTART=true
```

```text squarecloud.ignore
.env
.env.*
src/
test/
coverage/
!package-lock.json
```

```bash
squarecloud upload
```

O `dist` costuma estar no `.gitignore`. Aqui não atrapalha, porque ela não lê esse arquivo.

## O main.ts

O projeto novo do Nest já lê a porta:

```ts src/main.ts
await app.listen(process.env.PORT ?? 3000);
```

Em projeto antigo, procure um número fixo.

## Atualizar

```bash
npm run build && squarecloud commit --restart
```

Um atalho no `package.json` evita esquecer o build:

```json package.json
{
  "scripts": {
    "publicar": "nest build && squarecloud commit --restart"
  }
}
```

## O que vai e o que fica

| Vai | Fica |
| --- | --- |
| `dist/` | `node_modules/` |
| `package.json` e o lockfile | `src/` e `test/` |
| `squarecloud.app` | `.env` |

> [!sim] Limpe o `dist` antes
>
> O `nest build` pode deixar um arquivo de uma rota que você já apagou. O projeto novo do Nest limpa sozinho, com `deleteOutDir` no `nest-cli.json`.

> [!nao] `START=npm run start` no Nest
>
> Esse script chama `nest start`, que não existe lá. O de produção é `node dist/main.js`.

> [!atencao] "Cannot find module '/application/dist/main.js'"
>
> O `dist` não foi no zip, ou o build criou `dist/src/main.js`. Olhe com `squarecloud zip`.
