> [!definicao]
>
> Uma **Netlify Function** é um pedaço de código que roda no servidor quando alguém chama o endereço dela. Terminou de responder, ela pode dormir.

> [!analogia] A campainha do balcão
>
> A loja vazia não precisa de um vendedor em pé o dia todo. Há uma **campainha**. Alguém toca, o vendedor vem dos fundos, atende e volta. Tocar logo em seguida é rápido, porque ele ainda está por perto.

```animacao
campainha-do-balcao-netlify
```

## A primeira função

```js netlify/functions/ola.mjs
export default async (req) => {
  const nome = new URL(req.url).searchParams.get("nome") ?? "visitante";
  return Response.json({ mensagem: `Oi, ${nome}!` });
};

export const config = { path: "/api/ola" };
```

- A função **exportada como padrão** recebe o pedido e devolve a resposta.
- `config.path` escolhe o endereço. Sem ele, o endereço é `/.netlify/functions/ola`.
- A extensão `.mjs` diz ao Node que o arquivo usa `import` e `export`.

Rodando com `netlify serve` no computador:

```bash
curl "localhost:4320/api/ola?nome=Bia"
```

```text
{"mensagem":"Oi, Bia!"}
```

## Os limites

| | Valor |
| --- | --- |
| Tempo por pedido | 60 segundos |
| Tempo em segundo plano | 15 minutos |
| Tempo de uma função agendada | 30 segundos |
| Tamanho do pedido e da resposta | 6 MB (20 MB em *streaming*) |
| Memória | 1024 MB |

## Rodar em horário marcado

```js netlify/functions/limpeza.mjs
export default async () => {
  console.log("Limpando recados antigos");
};

export const config = { schedule: "0 6 * * *" };
```

O horário está em **UTC**. As 6h em UTC são 3h da manhã em Brasília.

## Uma parte pública, outra não

```ramos
Navegador
Chama /api/pagar, sem saber de senha nenhuma -> função
A função lê a chave da variável de ambiente -> serviço de pagamento
```

Esse é o uso mais comum de função em site estático: guardar a chave que o front não pode ter.

> [!sim] Uma função por assunto
>
> `recados`, `pagamento`, `contato`. Mais fácil de achar no log.

> [!nao] Guardar visita em uma variável
>
> `let visitas = 0` conta certo no seu computador e enlouquece lá, porque pode haver várias cópias da função, cada uma com o seu número.

> [!atencao] Região longe soma atraso
>
> As funções rodam por padrão em Ohio, nos Estados Unidos. Se o seu banco está em São Paulo, cada consulta atravessa o continente. Ponha a função e o banco **perto um do outro**.
