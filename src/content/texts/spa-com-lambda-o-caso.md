> [!definicao]
>
> Este projeto entrega um **painel com login**: o front é um aplicativo React servido como arquivo, a API roda em **Lambda**, os dados ficam no **DynamoDB** e o login é do **Cognito**. Nada fica ligado esperando.

> [!analogia] A máquina de vender fruta
>
> A quitanda é uma loja com gente de pé o dia todo. O painel dos fornecedores é uma **máquina automática** no corredor: fica quieta, e só gasta quando alguém aperta um botão. Para vinte apertos por hora, não faz sentido pagar um atendente em pé.

```animacao
maquina-de-vender-fruta-aws
```

## O caso

A Jandira compra de 200 fornecedores. Hoje, cada um manda a oferta por mensagem, e o Rui copia para uma planilha às cinco da manhã. O painel precisa:

- deixar cada fornecedor **oferecer e cancelar** as próprias frutas;
- nunca mostrar a um o preço do **outro**;
- dar ao Rui a lista do dia, da mais barata para a mais cara;
- custar pouco, porque o uso se concentra em duas horas.

## O desenho

**Do navegador ao dado**

```fluxo
CloudFront | um endereço só, com domínio e certificado
Caminho comum | o S3 entrega os arquivos do React
Caminho /api | o API Gateway confere o crachá
Lambda | valida, aplica a regra e responde
DynamoDB | uma leitura direta, sem varrer a tabela
```

O login corre por fora: o navegador vai à tela do **Cognito**, volta com um código, troca pelo crachá e o apresenta a cada chamada.

## As decisões

| Decisão | Por quê | O que perdemos |
|---|---|---|
| React como arquivo, sem servidor | painel atrás de login não precisa aparecer no Google | primeira tela depende do JavaScript |
| API HTTP, e não REST, no API Gateway | confere o crachá sozinha e custa menos | sem cache nem chaves de uso |
| **Uma** função com quatro rotas | um lugar para publicar e manter aquecido | permissões iguais para as quatro |
| DynamoDB | três consultas conhecidas, sem conexão para administrar | consulta nova pode exigir índice novo |
| `/api` no mesmo domínio | sem CORS e sem segundo certificado | o CloudFront entra no caminho da API |
| CDK | front, API e permissões na mesma linguagem | mais uma ferramenta |

Nada aqui usa VPC. Sem VPC, não há NAT para pagar nem sub-rede para planejar.

## Quando este desenho não serve

- A página precisa aparecer no Google com conteúdo: use [renderização no servidor](/conceitos/web-no-ecs-front-end-com-renderizacao-no-servidor).
- Os relatórios cruzam dez tabelas e mudam toda semana: use um banco relacional.
- O uso é alto e constante o dia todo: contêineres podem sair mais baratos.

## O que há na pasta

```arvore
painel/
  web/ # o front em React
  api/ # handler.ts e ofertas.ts
  infra/ # pilha.ts, a nuvem inteira
  testes/ # API e infraestrutura
  publicar.sh # envia o front
  cdk.json # domínio e certificado
```

O arquivo `infra/pilha.ts` tem cerca de 150 linhas. Transformado pelo CDK, vira esta lista de recursos:

```text cdk synth, recursos por serviço
ApiGatewayV2    8
Cognito         5
Lambda          5
CloudFront      4
IAM             2
S3              2
DynamoDB        1
Logs            1
total          28
```

O código da API e os testes rodaram de verdade, com o DynamoDB emulado. O front foi compilado e enviado a um S3 emulado. Nenhuma conta da AWS foi usada, então a tela de login e a borda do CloudFront **não** foram exercitadas aqui.

A seguir, [publicar o front React](/conceitos/spa-com-lambda-publicar-o-front-react).

> [!atencao] Serverless por moda
>
> "Sem servidor" não quer dizer sem trabalho. Você troca cuidar de máquina por cuidar de **permissões, limites e eventos**. Para este painel a troca é ótima. Para um sistema com 80 telas, relatórios e regras que se cruzam, um contêiner com PostgreSQL costuma dar menos dor de cabeça.
