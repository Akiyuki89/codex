> [!definicao]
>
> O **AWS Amplify** publica **front-ends**: a parte do sistema que roda no navegador. Você aponta a pasta ou o repositório, e ele instala as dependências, **constrói** o site, espalha os arquivos por uma [CDN](/conceitos/amazon-cloudfront) e entrega um endereço com HTTPS.

> [!analogia] O letreiro da gráfica
>
> A Jandira mudava o preço da banana e ia à gráfica encomendar um cartaz, buscar e colar. Agora ela escreve no caderno, e a gráfica **vê o caderno**: imprime uma prova, manda para ela conferir e, com o "pode colar", troca o cartaz de **todas as lojas** na mesma hora.

```animacao
letreiro-da-grafica-aws
```

## Qual Amplify?

O nome juntou várias coisas ao longo dos anos. Em janeiro de 2027:

| | O que é | Para quem |
| --- | --- | --- |
| **AWS Amplify (Gen 3)** | Hospedagem e back-end em Postgres, com plano mensal. Lançado em 30 de novembro de 2026 | Projeto novo |
| **Amplify Hosting** | A hospedagem de antes, cobrada por uso. Continua no ar | Quem já usa, ou precisa de algo que a nova não tem |
| **Gen 2** | Back-end escrito em TypeScript, com AppSync e DynamoDB | Projetos que já nasceram nele |
| **Gen 1** | A ferramenta `amplify` original | Ninguém novo: o suporte acaba em **1º de maio de 2027** |

Tutoriais antigos mandam rodar `amplify init` ou `npm create amplify`. São as gerações 1 e 2.

## Publicar

Você precisa da [AWS CLI](/conceitos/instalar-e-entrar-com-sso-na-aws-cli) atualizada e do Node.js 24. Na pasta do site:

```bash
aws amplifygen3 local init
aws amplifygen3 deploy
aws amplifygen3 deploy --env production
```

O primeiro comando só cria um arquivo no seu computador. O segundo publica em **preview** e devolve um endereço como `https://preview-xxxx--quitanda.amplify.app`. O terceiro publica para valer. O `deploy` sem nada no fim vai sempre para a prévia, então é difícil trocar a produção sem querer.

O arquivo criado descreve a construção:

```json amplify.jsonc
{
  "name": "quitanda",
  "deploy": {
    "install": "npm ci",
    "build": "npm run build",
    "output_directory": "dist"
  }
}
```

São comandos para a sua conta. O emulador desta trilha não cobre o Amplify, e este texto segue a documentação de janeiro de 2027.

## O que acontece por dentro

**Do comando ao navegador do cliente**

```fluxo
Envio | o código sobe, sem a pasta node_modules
Construção | uma máquina temporária roda install e build
Separação | arquivos prontos vão para a CDN, código de servidor vira função
Prévia | um endereço próprio para conferir
Produção | a troca é de uma vez: ou a versão velha, ou a nova
Volta | o rollback aponta de novo para a versão anterior
```

O item "código de servidor" interessa a quem usa Next.js, Nuxt, Astro ou SvelteKit. Uma parte da página pode ser montada na hora do pedido, e o Amplify cuida dessa parte. Sites de React, Vue ou Angular puros são só arquivos.

## Ligar ao Git

Conectado ao GitHub ou ao GitLab, cada *push* publica, e cada **pull request** ganha o próprio endereço de prévia, escrito como comentário. Quem aprova a mudança abre o site de verdade, no celular, em vez de imaginar pelo código.

## O erro clássico: 404 ao atualizar

O cliente abre a página inicial, clica em "Cestas", e o endereço vira `/cestas`. Funciona. Ele aperta atualizar, e aparece **404**.

Em um site de página única, `/cestas` não existe como arquivo. Quem desenha a tela é o JavaScript da página inicial. Ao atualizar, o navegador pede `/cestas` ao servidor, que não acha. O conserto é mandar o servidor entregar a página inicial para caminhos desconhecidos. Na Gen 3, é a opção `spa_fallback` do `amplify.jsonc`. No Hosting antigo, uma regra de reescrita no console.

Outro tropeço comum: a variável de ambiente que "não chega". No front-end, ela é **gravada na construção**. Mudou o valor, publique de novo. E tudo que entra no front-end é público: senha nenhuma vai ali.

## Quanto custa

Os planos da Gen 3, por conta da AWS, na página oficial em janeiro de 2027:

| | Basic | Pro | Pro Plus |
| --- | --- | --- | --- |
| Por mês | US$ 0 | US$ 20 | US$ 45 |
| Tráfego | 100 GB | 1 TB | 50 TB |
| Pedidos à CDN | 1 milhão | 1 milhão | 10 milhões |
| Processador, com as construções | 5 vCPU-horas | 100 | 150 |
| Aplicativos | 25 | 50 | 100 |

O excedente vem **desligado**. No Basic, o recurso que bate o limite pausa até o mês virar. Para uma loja, pausar é pior que pagar: use um plano pago e decida o teto.

O Amplify Hosting antigo cobra por minuto de construção, GB guardado e GB entregue.

```ramos
Amplify, ou S3 com CloudFront?
Next.js ou similar com parte no servidor -> Amplify
Quero prévia por pull request sem montar nada -> Amplify
Só arquivos prontos, e Terraform em tudo -> S3 com CloudFront
Subdomínio curinga, um por cliente -> Amplify Hosting antigo ou CloudFront
```

> [!nao] Confira a região
>
> No lançamento, a Gen 3 estava em nove regiões, nos Estados Unidos, na Europa e na Ásia. Os arquivos são entregues pela CDN, perto do cliente, e a parte de servidor fica na região escolhida. Antes de começar, veja na lista se São Paulo já entrou. O Hosting antigo está em São Paulo.

> [!atencao] Apagar é para sempre
>
> `aws amplifygen3 app delete` remove o aplicativo e os dois ambientes, com banco e usuários se houver. Não existe lixeira.
