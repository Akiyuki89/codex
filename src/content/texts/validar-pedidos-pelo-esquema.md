> [!definicao]
>
> Um **esquema** é o contrato da sua API por escrito: quais rotas existem, que campos cada uma recebe e de que tipo. **Validar pelo esquema** é comparar cada pedido com esse contrato e **recusar o que não combina**, antes de o seu programa tocar nele.

> [!analogia] A fôrma do gelo
>
> A água só vira cubo se entra **na fôrma**. Ninguém precisa listar tudo o que não é cubo: bola, estrela, pedra. O que não cabe, **não entra**. O esquema é a fôrma dos pedidos.

```animacao
forma-de-gelo-cloudflare
```

## Duas maneiras de se defender

| | Caçar o ruim | Aceitar só o combinado |
| --- | --- | --- |
| Pergunta | Isto parece um ataque? | Isto está no contrato? |
| Exemplo | Regras gerenciadas do WAF | Esquema |
| Ataque novo | Pode passar | Para, se foge do formato |
| Trabalho | Ajustar alarmes falsos | Manter o contrato em dia |

As duas se somam.

## O contrato

O formato mais usado é o **OpenAPI**, um arquivo YAML ou JSON. Um pedaço dele:

```yaml pedidos.yaml
openapi: 3.0.3
info: { title: Loja, version: "1.0" }
paths:
  /api/pedidos:
    post:
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [produto, quantidade]
              additionalProperties: false
              properties:
                produto: { type: integer, minimum: 1 }
                quantidade: { type: integer, minimum: 1, maximum: 20 }
```

Vários frameworks geram este arquivo a partir do código, como mostram os artigos de [Express](/conceitos/openapi-no-express) e [Fastify](/conceitos/json-schema-no-fastify).

## A régua em ação

Um validador pequeno, só com as regras do contrato acima:

```js regua.mjs
const contrato = {
  "POST /api/pedidos": {
    obrigatorios: ["produto", "quantidade"],
    campos: { produto: { min: 1 }, quantidade: { min: 1, max: 20 } },
  },
};
export function validar(rota, corpo) {
  const c = contrato[rota];
  if (!c) return "rota fora do contrato";
  for (const nome of c.obrigatorios) if (!(nome in corpo)) return `falta "${nome}"`;
  for (const [nome, valor] of Object.entries(corpo)) {
    const r = c.campos[nome];
    if (!r) return `campo inesperado "${nome}"`;
    if (!Number.isInteger(valor)) return `"${nome}" precisa ser número inteiro`;
    if (valor < r.min || valor > (r.max ?? Infinity)) return `"${nome}" fora do intervalo`;
  }
  return "ok";
}
const testes = [
  ["POST /api/pedidos", { produto: 7, quantidade: 2 }],
  ["POST /api/pedidos", { produto: 7 }],
  ["POST /api/pedidos", { produto: "7", quantidade: 2 }],
  ["POST /api/pedidos", { produto: 7, quantidade: -5 }],
  ["POST /api/pedidos", { produto: 7, quantidade: 2, preco: 0.01 }],
  ["GET /api/tudo", {}],
];
for (const [rota, corpo] of testes) console.log(JSON.stringify(corpo).padEnd(45), validar(rota, corpo));
```

O resultado:

```text saída
{"produto":7,"quantidade":2}                  ok
{"produto":7}                                 falta "quantidade"
{"produto":"7","quantidade":2}                "produto" precisa ser número inteiro
{"produto":7,"quantidade":-5}                 "quantidade" fora do intervalo
{"produto":7,"quantidade":2,"preco":0.01}     campo inesperado "preco"
{}                                            rota fora do contrato
```

Olhe o quinto pedido: alguém tentou mandar **o próprio preço**. Sem a régua, um programa distraído poderia aceitar. Com `additionalProperties: false`, o campo desconhecido derruba o pedido.

## Na Cloudflare

Com o API Shield, o caminho em dezembro de 2026 é:

**Do arquivo à regra**

```fluxo
Em Web Assets > Schema validation, envie o arquivo OpenAPI
A Cloudflare passa a marcar os pedidos fora do contrato
Olhe por alguns dias o que ele marcaria
Crie uma regra própria com o campo de violação e a ação Block
```

O campo se chama `cf.schema_validation.uploaded.violated`. A detecção, sozinha, **não bloqueia**: quem bloqueia é a regra que você escreve. Há também um modelo pronto para recusar rotas que não estão no contrato.

Aceita-se OpenAPI **3.0**, em YAML ou JSON. Um arquivo 3.1 entra se não usar o que é só da 3.1.

## Sem o Enterprise

Ponha a validação na **primeira linha** da rota, no servidor ou num [Worker](/conceitos/o-que-e-um-worker). Bibliotecas como o Zod fazem isso com poucas linhas. O ganho principal é igual: o resto do código recebe dados que já estão no formato certo.

> [!nao] Contrato velho barra cliente novo
>
> Quando você acrescenta um campo na API, o esquema precisa mudar **antes** da publicação. Gerar o arquivo a partir do código, na esteira de entrega, evita o esquecimento.

> [!atencao] Formato certo não é permissão
>
> `{"produto": 7, "quantidade": 2}` passa na régua mesmo se o produto 7 não estiver à venda para aquele cliente. O esquema confere a **forma**. A regra do negócio continua no seu programa.
