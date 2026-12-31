> [!definicao]
>
> Por baixo do comando há Docker comum: uma **imagem** construída aqui e guardada em um **registro** da AWS.

> [!analogia] A cozinha com vidro
>
> O prato chega igual com ou sem vidro. Mas quem **vê a cozinha** sabe dizer onde demorou e por que veio frio.

```animacao
cozinha-com-vidro-mau
```

## As etapas

**mau deploy**

```fluxo
Procura o nest-cli.json na pasta
Pede ou lê a chave e o segredo
Cria um .dockerignore, se não houver
Faz login no registro de imagens
Constrói a imagem e envia
Cria a versão nova e troca a antiga
```

## O Dockerfile que ele usa

Resumido, sem as repetições de segurança:

```dockerfile
FROM node:24-bookworm-slim
WORKDIR /usr/src/app
COPY package*.json ./
RUN npm install --no-audit --legacy-peer-deps
COPY . .
RUN npm run build
CMD [ "node", "dist/main" ]
```

Três coisas para notar:

| Detalhe | Efeito |
| --- | --- |
| `npm install`, e não `npm ci` | Pode trocar versões pequenas dos pacotes |
| `COPY . .` sem limpar depois | Código-fonte e ferramentas de teste vão para a produção |
| Sem `USER` | O programa roda como root dentro do contêiner |

Por isso vale ter o [Dockerfile próprio](/conceitos/preparar-a-api-nest-para-o-mau).

## As opções

| Opção | Para quê |
| --- | --- |
| `--dockerfile <arquivo>` | Usar o seu |
| `--image <imagem>` | Trocar a base do automático |
| `--entry-file <arquivo>` | Quando o início não é `dist/main.js` |
| `--build-arg CHAVE=valor` | Passar um valor para o build |
| `--no-cache` | Construir do zero |
| `--on-conflict abort` | Parar se alguém publicou enquanto você construía. O padrão é `bump`: segue com um número novo |
| `--wait-for-service-stability` | Esperar a versão ficar de pé |
| `--ignore-env` | Perguntar a chave mesmo havendo `MAU_KEY` |

## Monorepo do Nest

```bash
mau deploy pagamentos
```

O nome é o que está em `projects`, no `nest-cli.json`.

> [!sim] Marque a versão com o commit
>
> Defina `GIT_HASH` antes do comando: `GIT_HASH=$(git rev-parse HEAD) mau deploy`. O painel passa a dizer qual código está no ar.

> [!nao] Construir em um computador sem espaço
>
> A imagem ocupa centenas de MB por versão. `docker system df` mostra quanto já foi.

> [!atencao] Mac com chip Apple
>
> O comando escolhe a arquitetura que a aplicação pede. Construir para outra arquitetura funciona, só demora mais.
