> [!definicao]
>
> O token do Cognito é um **[JWT](/conceitos/jwt-usos-e-cuidados)**: um texto assinado, que qualquer um consegue **ler** e só o Cognito consegue **assinar**. Validar é provar que ele saiu do **seu** user pool, está no prazo e foi feito para a **sua** API.

> [!analogia] A nota contra a luz
>
> O caixa não aceita uma nota só porque nela está escrito "cem reais". Ele a põe **contra a luz** e procura a marca-d'água, o fio, o relevo. Nota de outro país também é verdadeira, e mesmo assim não serve ali. Ser verdadeira e **servir** são coisas diferentes.

```animacao
nota-contra-a-luz-aws
```

## As cinco conferências

| Campo | Pergunta | Sem isso |
| --- | --- | --- |
| Assinatura | Foi o meu user pool que assinou? | Qualquer um inventa um token |
| `iss` | É do **meu** user pool? | Aceita token de outro |
| `exp` | Está no prazo? | Token roubado vale para sempre |
| `token_use` | É de acesso? | Aceita o de identidade |
| `client_id` | Veio de um programa que eu conheço? | Aceita o de outro aplicativo |

## Com a biblioteca da AWS

A `aws-jwt-verify` faz as cinco, e não tem dependências:

```js porta.js
import { CognitoJwtVerifier } from "aws-jwt-verify"
import { USER_POOL, CLIENTE } from "./ambiente.js"

export const conferidor = CognitoJwtVerifier.create({
  userPoolId: USER_POOL,
  clientId: CLIENTE,
  tokenUse: "access",
})

export async function quem(token) {
  try {
    const dados = await conferidor.verify(token)
    return { id: dados.sub, grupos: dados["cognito:groups"] ?? [] }
  } catch (e) {
    return { erro: e.message }
  }
}
```

Cinco visitantes chegam à porta:

```text saída
token da Rute          ok   grupos: assinantes
sem token              401  Empty JWT
grupo trocado à mão    401  Invalid signature
ID token no lugar      401  Token use not allowed: id. Expected: access
duas horas depois      401  Token expired at 2027-01-02T07:53:10.000Z
```

Na terceira linha, alguém abriu o token, trocou o grupo para `dono` e fechou de novo. O texto mudou, a assinatura não bate, e a API percebe. Na última, adiantamos o relógio em duas horas.

Devolva ao cliente só `401`, sem o motivo. O detalhe vai para o registro do servidor.

## De onde vem a chave

O Cognito publica as chaves **públicas** em um endereço fixo, o JWKS:

```text
https://cognito-idp.sa-east-1.amazonaws.com/CODIGO_DO_USER_POOL/.well-known/jwks.json
```

A biblioteca baixa uma vez e guarda em memória. Crie o conferidor **fora** da função que atende o pedido. Dentro dela, cada chamada baixa as chaves de novo: fica lento, e um soluço da rede derruba o login de todos.

Se aparecer um `kid` desconhecido, a biblioteca busca de novo sozinha. Não fixe a chave no código.

## Deixar o API Gateway fazer

```ramos
Onde está a API?
API Gateway HTTP -> Autorizador JWT pronto, sem código
API Gateway REST -> Autorizador do Cognito, pronto
ALB -> Autenticação OIDC na regra do balanceador
Lambda com URL, ECS, EC2 -> A biblioteca, no seu código
```

O [autorizador](/conceitos/autorizadores-no-api-gateway) recusa antes de o seu código rodar, e você não paga pela execução.

## Quem é, e o que pode

O token prova **quem** chegou. A conferência que falta é a que mais vaza dados:

```js trecho
const eu = await quem(token)
const pedido = await buscarPedido(req.params.id)
if (pedido.dono !== eu.id) return resposta(404)   // sem isto, a Rute lê o pedido do Davi
```

Para papéis, use `cognito:groups`. Para regras por área da API, use os **escopos** do access token.

## Sair não apaga o token

Um JWT vale até o `exp`, mesmo depois do `global-sign-out`: a sua API confere a assinatura sozinha e não pergunta ao Cognito. Com 1 hora de prazo, um token roubado dura até uma hora.

- Diminua o access token para 5 a 15 minutos. O refresh renova sem incomodar.
- Ligue a **rotação do refresh token**: cada uso troca o velho por um novo.
- Em operações graves, como trocar o e-mail, chame `GetUser` com o token: aí o Cognito responde na hora.

## Onde guardar no navegador

Token em `localStorage` é lido por qualquer script da página. O mais seguro é o servidor ficar com os tokens e dar ao navegador um [cookie](/conceitos/cookies-sessions-e-csrf) `HttpOnly`. Se não houver servidor, guarde em memória e use prazos curtos.

> [!nao] O relógio do servidor
>
> A conferência de prazo usa a hora da máquina. Um contêiner com o relógio atrasado aceita token vencido, e um adiantado recusa os bons. A biblioteca aceita uma folga em `graceSeconds`.

> [!atencao] Decodificar não é validar
>
> `jwt-decode` e funções parecidas só **abrem** o token, sem conferir nada. Servem para mostrar o nome na tela. Usadas na API, aceitam um token escrito à mão.
