> [!definicao]
>
> Um **Snippet** é um pequeno código em **JavaScript** que roda na borda **quando uma regra combina**. Ele pode mudar o pedido, mudar a resposta ou responder sozinho.

> [!analogia] O tempero do cozinheiro
>
> A maior parte dos pratos segue a **receita impressa**. Às vezes falta um toque: provar, pôr mais limão. Para isso o cozinheiro tem um **potinho de tempero ao lado do fogão**. Não é outra cozinha; é um ajuste de última hora.

```animacao
tempero-do-cozinheiro-cloudflare
```

## Um exemplo completo

A loja quer um aviso de manutenção para todos, menos para a equipe, que usa um cookie. As regras prontas não juntam essa condição com uma resposta própria e a hora de volta. Em código, fica assim:

```js manutencao.js
export default {
  async fetch(request) {
    const cookie = request.headers.get("cookie") ?? "";
    if (cookie.includes("equipe=sim")) return fetch(request);   // segue normal

    const corpo = "<h1>Voltamos às 14h</h1><p>Estamos trocando o estoque de lugar.</p>";
    return new Response(corpo, {
      status: 503,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "retry-after": "3600",
      },
    });
  },
};
```

O formato é o mesmo de um Worker: um objeto com a função `fetch`, que recebe um pedido e devolve uma resposta. O `fetch(request)` de dentro manda o pedido seguir para a origem.

## Testando no computador

`Request` e `Response` são padrões da web e existem no Node. Dá para exercitar o código sem conta nenhuma, trocando a ida à origem por uma resposta de mentira:

```js teste.mjs
import snippet from "./manutencao.js";
globalThis.fetch = async () => new Response("loja aberta");   // origem de mentira

for (const cookie of ["", "tema=escuro; equipe=sim"]) {
  const pedido = new Request("https://loja.exemplo.com.br/", { headers: { cookie } });
  const antes = performance.now();
  const r = await snippet.fetch(pedido);
  const texto = await r.text();
  const ms = performance.now() - antes;
  console.log(r.status, r.headers.get("retry-after") ?? "-", texto.slice(0, 24), ms < 5 ? "(dentro dos 5 ms)" : "");
}
```

```text saída
503 3600 <h1>Voltamos às 14h</h1> (dentro dos 5 ms)
200 - loja aberta (dentro dos 5 ms)
```

O tempo aqui é o do Node nesta máquina. Ele serve como ordem de grandeza, e não como medida da borda.

## Os limites

Em dezembro de 2026:

| | Free | Pro | Business | Enterprise |
| --- | --- | --- | --- | --- |
| Quantidade | 0 | 25 | 50 | 300 |
| Pedidos extras por execução | 0 | 2 | 3 | 5 |

E, em todos: **5 milissegundos** de execução, **2 MB** de memória e **32 KB** de código. Não é pouco para mexer em cabeçalhos; é nada para processar imagem.

## Snippet ou Worker?

| Preciso de | Snippet | [Worker](/conceitos/o-que-e-um-worker) |
| --- | --- | --- |
| Mudar cabeçalho com lógica | Sim | Sim |
| Banco, arquivos, filas | Não | Sim |
| Variáveis e segredos | Não | Sim |
| Registros para depurar | Não | Sim |
| Rodar de hora em hora | Não | Sim |
| Usar no plano Free | Não | Sim |
| Custo | Incluído no plano pago | Por uso, com parte grátis |

A pergunta que decide: *é um ajuste no caminho ou é uma aplicação?* Se você pensou em guardar alguma coisa, é uma aplicação.

## Criando

No painel, em **Rules > Snippets**, escolha um modelo ou **Create Snippet**. Dê o nome, que não pode ser mudado depois, cole o código e use as abas **HTTP** e **Preview** para experimentar. Em **Snippet rule**, defina quando ele roda e clique em **Deploy**.

Vários Snippets podem agir no mesmo pedido, em sequência: cada um recebe o que o anterior deixou. Eles rodam **depois** das Cache Rules e quase no fim da fila do [motor de regras](/conceitos/motor-de-regras-da-cloudflare).

## Usos que a documentação traz prontos

- Teste A/B, com um cookie que mantém a pessoa no mesmo grupo.
- Tirar campos de uma resposta em JSON.
- Reescrever links antigos no HTML durante uma migração.
- Tentar outro servidor quando o primeiro responde com erro.

> [!nao] Guardar senha no código do Snippet
>
> Não há lugar para segredos nele, e o código fica visível a quem tem acesso ao painel. Precisa de chave secreta? É caso de Worker, com [variáveis e segredos](/conceitos/variaveis-e-segredos-em-workers).

> [!atencao] Procure a regra pronta primeiro
>
> Redirecionar, mudar cabeçalho e trocar porta já têm regra própria, que qualquer pessoa da equipe entende e que não tem erro de digitação. Código é para o que sobra.
