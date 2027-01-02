> [!definicao]
>
> Um aplicativo React compilado é uma pasta: **uma página** e alguns arquivos de JavaScript. Publicar é copiar essa pasta para o S3 na ordem certa e dizer ao CloudFront o que pode guardar.

> [!analogia] Trocar o cardápio
>
> Jandira troca o cardápio da parede. Primeiro ela põe as frutas novas na prateleira, e **só depois** pendura o cardápio. Se fizesse ao contrário, alguém pediria uma fruta que ainda não chegou. E ela não joga fora as antigas na hora: há gente na loja com o cardápio velho na mão.

```animacao
trocar-o-cardapio-aws
```

## Compilar

```text npm run build
dist/index.html                        0.40 kB │ gzip:  0.26 kB
dist/assets/compras-DzuMxuGk.js        0.65 kB │ gzip:  0.40 kB
dist/assets/jsx-runtime-DvOFx2dM.js   76.55 kB │ gzip: 20.34 kB
dist/assets/index-CmSXhPQ1.js        213.63 kB │ gzip: 67.30 kB
```

O pedaço no meio do nome (`-DzuMxuGk`) é um **resumo do conteúdo**. Mudou uma letra do código, mudou o nome. Por isso esses arquivos podem ficar guardados para sempre: o conteúdo de um nome nunca muda.

O arquivo `compras` saiu separado porque só o Rui abre aquela tela. O `lazy` do React fez a divisão.

## Enviar na ordem

```bash publicar.sh
#!/usr/bin/env bash
set -euo pipefail
: "${BUCKET:?}" "${DISTRIBUICAO:?}"

# 1. os arquivos com código no nome, guardados por um ano, sem apagar os antigos
aws s3 sync dist/assets "s3://$BUCKET/assets" --cache-control 'public,max-age=31536000,immutable'
# 2. por último, a página que aponta para eles, conferida a cada visita
aws s3 cp dist/index.html "s3://$BUCKET/index.html" --cache-control 'no-cache' --content-type 'text/html; charset=utf-8'
# 3. a borda esquece só a página
aws cloudfront create-invalidation --distribution-id "$DISTRIBUICAO" --paths /index.html --query Invalidation.Status --output text
```

O que o S3 passou a dizer sobre cada arquivo:

```text Cache-Control de cada arquivo

```

`no-cache` engana pelo nome: o navegador **pode** guardar, mas precisa perguntar se mudou antes de usar. A resposta costuma ser um "não mudou" de poucos bytes.

Repare no que o roteiro **não** faz: apagar os arquivos antigos. Quem abriu o painel há uma hora ainda vai pedir o `compras` da versão anterior. Limpe por idade, com uma [regra de ciclo de vida](/conceitos/classes-de-armazenamento-e-ciclo-de-vida-no-s3), e mesmo assim com folga de semanas.

## O bucket trancado

```ts infra/pilha.ts, o bucket
// site
const arquivos = new s3.Bucket(this, "Site", {
  blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
  enforceSSL: true,
  versioned: true,
});
```

Ninguém lê o bucket direto. O CloudFront se identifica com o **OAC** (controle de acesso da origem), e a política do bucket só aceita essa distribuição. O CDK escreve a política sozinho quando você usa `withOriginAccessControl`.

Não ligue a "hospedagem de site estático" do S3. Ela exige bucket público e não fala HTTPS.

## A tela que some ao atualizar

O React inventa endereços. `/compras` é uma tela, e **não existe** um arquivo com esse nome. Clicando no menu, funciona. Apertando F5, o S3 responde com erro.

A correção é uma função minúscula na borda:

```ts infra/pilha.ts, a função da borda
// caminho sem ponto é tela do aplicativo: devolve o index.html
const telas = new cf.Function(this, "Telas", {
  runtime: cf.FunctionRuntime.JS_2_0,
  code: cf.FunctionCode.fromInline(`function handler(event) {
var pedido = event.request;
if (!pedido.uri.includes('.')) pedido.uri = '/index.html';
return pedido;
}`),
});
```

Testada com quatro endereços:

```text saída
/                            → /index.html
/compras                     → /index.html
/entrou                      → /index.html
/assets/index-CmSXhPQ1.js    → /assets/index-CmSXhPQ1.js
```

Muitos tutoriais ensinam outro caminho: trocar todo erro 403 e 404 pela página inicial. Isso vale para a **distribuição inteira**, inclusive para `/api`. Um "proibido" da API viraria a página inicial com código 200, e o front tentaria ler HTML como JSON. A função só age nos arquivos.

## Cabeçalhos de proteção

```ts infra/pilha.ts, os cabeçalhos
const cabecalhos = new cf.ResponseHeadersPolicy(this, "Cabecalhos", {
  securityHeadersBehavior: {
    contentSecurityPolicy: {
      override: true,
      contentSecurityPolicy: `default-src 'self'; connect-src 'self' ${pessoas.userPoolProviderUrl} ${entrada.baseUrl()}; frame-ancestors 'none'; base-uri 'none'`,
    },
    strictTransportSecurity: { accessControlMaxAge: Duration.days(365), override: true },
    contentTypeOptions: { override: true },
    referrerPolicy: { referrerPolicy: cf.HeadersReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN, override: true },
  },
});
```

A **política de conteúdo** diz ao navegador: rode só scripts deste endereço e converse só com este endereço e com o login. Se um dia entrar um script estranho, ele não tem para onde mandar os dados.

## As duas configurações do front

`VITE_LOGIN` e `VITE_APLICATIVO` entram na compilação. Elas são **públicas**: qualquer visitante as encontra no arquivo. Não há problema, porque identificam o login, e não provam nada. Nenhum segredo pode entrar aqui.

A seguir, [a API](/conceitos/spa-com-lambda-api-http-com-lambda-em-typescript).

> [!atencao] Limpar a borda inteira a cada publicação
>
> Invalidar `/*` esvazia todas as cópias do mundo, e a primeira visita de cada cidade fica lenta. Com nome que muda sozinho, só o `index.html` precisa ser esquecido. As primeiras 1.000 limpezas do mês não são cobradas, e cada caminho conta como uma.
