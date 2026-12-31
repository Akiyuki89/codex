> [!definicao]
>
> O deploy com o Mau é um comando que **constrói a imagem no seu computador**, envia para a AWS e troca a versão que está no ar.

> [!analogia] Mandar o bolo pronto
>
> O bolo é assado na **sua cozinha**, e não na festa. Por isso você precisa de forno em casa: o Docker. O entregador leva a caixa fechada.

```animacao
bolo-pronto-na-caixa-mau
```

## Antes

| Preciso de | Conferir |
| --- | --- |
| Node 20 ou mais novo | `node --version` |
| Docker ligado | `docker info` |
| Projeto Nest que constrói | `npm run build` |
| Conta no Mau | `mau.nestjs.com` |

## No painel

1. Entre em `mau.nestjs.com` e crie a conta.
2. Crie um **projeto** e escolha a região. Para público no Brasil, prefira São Paulo se ela aparecer na lista.
3. Crie a **aplicação** do tipo API, com o menor tamanho.
4. Cadastre as [variáveis de ambiente](/conceitos/variaveis-de-ambiente-no-mau).
5. Gere a **chave** e o **segredo** de API. Guarde os dois.

A posição dos botões pode mudar. Os textos do painel guiam cada passo.

## No terminal

Nest 12:

```bash
cd api
npx nest deploy
```

Se o Mau não estiver no projeto, o comando oferece instalar.

Nest 11 ou mais antigo:

```bash
npm install -g @nestjs/mau
mau deploy
```

Ele pergunta a chave e o segredo. Para não digitar toda vez:

```bash
export MAU_KEY="sua-chave"
export MAU_SECRET="seu-segredo"
```

## O que aparece

```text
Welcome to Mau! https://mau.nestjs.com
Getting your Nest project ready for deployment...
Logging in to the Docker registry...
Building Docker image...
Docker image built successfully!
Pushing Docker image to the registry...
Docker image pushed successfully, almost there!
```

Essas mensagens estão no código do pacote `@nestjs/mau` 0.2.9. Sem uma conta paga, não executei o envio até o fim.

## Conferir

O painel mostra o endereço da aplicação:

```bash
curl https://<endereço-do-painel>/saude
```

> [!sim] Use `--wait-for-service-stability`
>
> Sem isso, o comando termina antes de a versão nova estar de pé, e você comemora cedo.

> [!nao] Rodar o deploy com mudanças sem commit
>
> A imagem leva o que está na pasta. Ninguém mais consegue reproduzir aquela versão.

> [!atencao] Com Dockerfile próprio
>
> `mau deploy --dockerfile Dockerfile`. É assim que a imagem menor do tópico anterior entra em cena.
