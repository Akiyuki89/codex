> [!definicao]
>
> Uma **Vercel Function** é um pedaço do seu back que a Vercel liga quando chega um pedido.

> [!analogia] O garçom que atende várias mesas
>
> Ele não fica parado ao lado de uma mesa esperando o prato. Anota o pedido, e enquanto a **cozinha trabalha**, atende a mesa seguinte. É assim que uma cópia da função cuida de vários pedidos.

```animacao
garcom-de-varias-mesas-vercel
```

## A primeira rota

```js api/ola.js
export function GET(request) {
  const nome = new URL(request.url).searchParams.get("nome") ?? "visitante";
  return Response.json({ mensagem: `Oi, ${nome}!` });
}
```

O projeto precisa de `"type": "module"` no `package.json`, ou o arquivo pode se chamar `ola.mjs`. Testado com `vercel dev`:

```bash
curl "localhost:3000/api/ola?nome=Bia"
```

```text
{"mensagem":"Oi, Bia!"}
```

Para receber dados, exporte também `POST`:

```js api/recados.js
export async function POST(request) {
  const { texto } = await request.json();
  if (!texto) return Response.json({ erro: "Escreva alguma coisa." }, { status: 400 });
  return Response.json({ texto }, { status: 201 });
}
```

## Os limites

| | Hobby | Pro |
| --- | --- | --- |
| Tempo por pedido | 300 s | 300 s, até 800 s se você pedir |
| Memória | 2 GB | Até 4 GB |
| Corpo do pedido e da resposta | 4,5 MB | 4,5 MB |
| Tamanho do pacote da função | 250 MB | 250 MB |

## Escolha a região

Toda função nasce em Washington. Se o banco está em São Paulo, cada consulta vai e volta entre os dois países. Uma página com dez consultas repete a viagem dez vezes.

```json vercel.json
{ "regions": ["gru1"] }
```

Também dá para mudar em **Settings**, **Functions**. No Hobby, é uma região por vez. O preço varia por região.

## Quanto custa esperar

A Vercel cobra o **processador em uso** separado da **memória reservada**. Enquanto a função espera o banco, o processador não conta. A memória conta até o último pedido terminar.

> [!sim] Junte rotas parecidas
>
> Uma função para o assunto inteiro aproveita melhor as cópias que já estão acordadas.

> [!nao] Receber foto de 12 MB pela função
>
> O limite de 4,5 MB responde **413**. Peça um endereço de envio direto ao armazenamento.

> [!atencao] WebSocket mudou
>
> Com o Fluid compute, as funções da Vercel aceitam WebSocket. A conexão dura no máximo o tempo da função: prepare o front para reconectar.
