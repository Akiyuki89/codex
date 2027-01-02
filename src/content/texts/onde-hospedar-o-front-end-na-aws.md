> [!definicao]
>
> O **front-end** é a parte que roda no navegador: HTML, CSS, JavaScript e imagens. Hospedar é deixar esses arquivos em um lugar rápido e com cadeado. A escolha depende de uma pergunta: o HTML já está **pronto**, ou é **montado** a cada visita?

> [!analogia] O folheto e o garçom
>
> Um **folheto** impresso fica na banca, e cada pessoa pega o seu. Mil pessoas não dão mais trabalho que dez. Um **cardápio falado** depende de um garçom ali, na hora, que sabe o que acabou. Ninguém contrata garçom para entregar folheto.

```animacao
folheto-ou-garcom-aws
```

## Descubra o seu caso

```ramos
O que o build entrega?
Depois do build, existe uma pasta só com arquivos -> HTML pronto: S3 com CloudFront
O comando de produção deixa um servidor ligado -> HTML montado na hora: contêiner, Lambda ou Amplify
O HTML muda por pessoa, mas o resto é igual -> HTML pronto, e o navegador busca os dados na API
```

React com Vite, Angular e Vue comuns caem no primeiro. Next.js, Nuxt e SvelteKit podem cair em qualquer um: depende de como o projeto foi escrito.

## As opções

| | S3 + CloudFront | Amplify Hosting | Contêiner com CloudFront na frente |
|---|---|---|---|
| HTML montado na hora | não | sim, nos formatos que ele aceita | sim, qualquer um |
| Publicar a cada `git push` | você monta | pronto | você monta |
| Uma cópia por pull request | trabalho seu | pronto | trabalho seu |
| Controle de cabeçalhos, cache e firewall | todo | parte | todo |
| Parado, custa | quase nada | quase nada | o contêiner ligado |

## A conta do caso comum

Um site com 300 mil visitas por mês, cada uma baixando 1,5 MB em 30 arquivos:

```text S3 com CloudFront
S3 Standard, guardar                             0,50 GB  US$      0,02
CloudFront, entrega na América do Sul             450 GB  US$     49,50
CloudFront, pedidos HTTPS              9.000.000 pedidos  US$     19,80
-----------------------------------------------------------------------
Total do mês                                              US$     69,32
```

O peso está na **entrega**, e não em guardar. Duas ações cortam a maior parte: comprimir imagens, e dar cache longo aos arquivos com nome único, para quem volta não baixar de novo. Existe também o [plano de preço fixo do CloudFront](/conceitos/origem-privada-cabecalhos-e-planos-do-cloudfront). Preços de janeiro de 2027.

## Três armadilhas de qualquer opção

**A página que só funciona pelo menu.** A pessoa abre `/pedidos/31` direto, e recebe 403 ou 404. Esse arquivo não existe: quem entende o endereço é o JavaScript. Configure a entrega para devolver o `index.html` nesses casos.

**A versão velha que não sai.** Dê cache de um ano aos arquivos com código no nome, como `app.4f2a.js`, e **nenhum** ao `index.html`. É ele que aponta para os novos.

**O segredo no pacote.** Tudo o que vai para o navegador é público, mesmo que o nome da variável diga `SECRET`. Chave de API fica no back-end.

## E o S3 sozinho?

O S3 tem um modo "site", com endereço próprio. Ele não tem cadeado (HTTPS) no seu domínio, e exige deixar o balde público. Use sempre o CloudFront na frente, com o balde **fechado**, e só ele autorizado a ler.

## Juntar front e API no mesmo domínio

Com o CloudFront, `/` vem do S3 e `/api/*` vai para o back-end. O navegador enxerga um lugar só, e o [CORS](/conceitos/cors-com-s3-cloudfront-e-api-gateway) deixa de ser assunto. Para a maioria dos projetos, é o desenho que dá menos dor de cabeça.

## Fora da AWS também vale

Netlify, Vercel e Cloudflare hospedam front-end muito bem. Se o back-end já está na AWS, há uma vantagem em ficar junto: uma conta, um lugar de registros e um firewall. Se o projeto é só o front, compare sem paixão. A seção de [deploys rápidos](/conceitos/o-que-e-netlify) tem o passo a passo de cada um.

> [!atencao] Apagar os arquivos velhos na publicação
>
> Quem está com a página aberta ainda vai pedir o pedaço antigo do JavaScript, e recebe erro. Envie os novos, e deixe os velhos por alguns dias antes de limpar.
