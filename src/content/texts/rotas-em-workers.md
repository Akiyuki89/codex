> [!definicao]
>
> **Rotear** é olhar o endereço e o método do pedido e **escolher a função** que responde. Um Worker tem uma porta só, o `fetch`. Quem separa `/produtos` de `/pedidos` é o seu código.

> [!analogia] O carteiro do prédio sem elevador
>
> Toda a correspondência cai na mesma caixa da entrada. Alguém lê "apto 301" e sobe três andares; lê "aos cuidados da síndica" e vai à sala dela. Carta para o 901, num prédio de oito andares, **volta com um carimbo**.

```animacao
carta-do-901-cloudflare
```

## Um roteador em 20 linhas

O **`URLPattern`** já vem pronto nos Workers. Ele compara o endereço com um modelo, e `:id` guarda aquele pedaço:

```js index.js
const produtos = new Map([["1", "caderno"], ["2", "lápis"]]);

const rotas = [
  ["GET", "/produtos", () => Response.json(Object.fromEntries(produtos))],
  ["GET", "/produtos/:id", ({ id }) =>
    produtos.has(id) ? Response.json({ id, nome: produtos.get(id) }) : erro(404, "produto não existe")],
  ["DELETE", "/produtos/:id", ({ id }) => (produtos.delete(id), new Response(null, { status: 204 }))],
].map(([metodo, caminho, fn]) => ({ metodo, modelo: new URLPattern({ pathname: caminho }), fn }));

const erro = (status, mensagem, headers) => Response.json({ erro: mensagem }, { status, headers });

export default {
  async fetch(request, env, ctx) {
    const doEndereco = rotas.filter((r) => r.modelo.test(request.url));
    if (!doEndereco.length) return erro(404, "endereço não existe");

    const rota = doEndereco.find((r) => r.metodo === request.method);
    if (!rota) return erro(405, "método não aceito", { allow: doEndereco.map((r) => r.metodo).join(", ") });

    const partes = rota.modelo.exec(request.url).pathname.groups;
    return rota.fn(partes, request, env, ctx);
  },
};
```

```text cinco pedidos
GET /produtos -> {"1":"caderno","2":"lápis"} 200
GET /produtos/2 -> {"id":"2","nome":"lápis"} 200
GET /produtos/9 -> {"erro":"produto não existe"} 404
GET /clientes -> {"erro":"endereço não existe"} 404
POST /produtos/2 -> {"erro":"método não aceito"} 405
Allow: GET, DELETE
```

O `Map` do exemplo mora na memória e some quando o [isolate](/conceitos/isolates-da-cloudflare) é descartado. Um projeto de verdade usa um banco.

## 404 e 405 são respostas diferentes

| Código | Quer dizer | Quando |
| --- | --- | --- |
| **404** | Este endereço não existe | `/clientes` |
| **404** | O endereço existe, o item não | `/produtos/9` |
| **405** | O endereço existe, o verbo não | `POST /produtos/2` |

Com o 405, mande o cabeçalho **`Allow`** com os verbos aceitos. Quem está integrando descobre o erro em segundos.

## Como o modelo lê o endereço

| Modelo | Aceita | Não aceita |
| --- | --- | --- |
| `/produtos` | `/produtos` | `/produtos/` |
| `/produtos{/}?` | Os dois | |
| `/produtos/:id` | `/produtos/7` | `/produtos/7/fotos` |
| `/produtos/:id(\\d+)` | Só números | `/produtos/azul` |
| `/arquivos/*` | Qualquer coisa abaixo | `/arquivos` |

## Ordem importa

As rotas são lidas de cima para baixo. Ponha a **mais específica primeiro**: `/produtos/novo` antes de `/produtos/:id`. Na ordem trocada, "novo" vira um `id`, e a página de cadastro nunca abre.

```ramos
Escrever à mão ou usar um framework?
Conte as rotas e o que se repete nelas
Até umas dez, sem login -> à mão
Login, validação e registro em todas -> Hono
Páginas completas, com telas -> um framework de site
```

## Dois sentidos da palavra rota

Nos Workers, "rota" também é o **endereço que liga o domínio ao Worker**, como `loja.exemplo.com.br/api/*`. Isso é configuração, está em [domínios e rotas](/conceitos/dominios-e-rotas-de-workers) e acontece **antes**. As rotas deste artigo são do código e acontecem **depois** que o pedido chegou.

> [!nao] Lembre do OPTIONS
>
> Se a API é chamada por uma página de **outro** domínio, o navegador manda antes um pedido `OPTIONS` para perguntar se pode. Sem resposta para ele, a chamada falha com erro de CORS, e a sua rota nem é visitada.

> [!atencao] Rota escondida não é rota protegida
>
> `/painel-secreto-2026` aparece no código da página, no histórico do navegador e nos registros. Toda rota que muda ou mostra dados precisa **conferir quem está pedindo**, mesmo que ninguém devesse conhecer o endereço.
