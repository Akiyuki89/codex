> [!definicao]
>
> Quando muitas pessoas pedem a **mesma coisa**, não faz sentido montar a resposta toda vez. O Worker pode **guardar uma cópia** no cache do centro de dados e devolver dali. Há três formas de fazer isso, com alcances diferentes.

> [!analogia] O gabarito da prova na parede
>
> Quarenta alunos perguntam a resposta da questão 5. O professor explica uma vez e **cola na parede**. Nos próximos dez minutos, quem chega lê sozinho. Mudou a questão, ele arranca o papel.

```animacao
resposta-na-parede-cloudflare
```

## Os três jeitos

| | Workers Cache | Cache API | `fetch` com `cf` |
| --- | --- | --- | --- |
| Guarda | A resposta **do seu Worker** | O que você mandar | O que veio **de outro servidor** |
| O seu código roda no acerto? | **Não** | Sim | Sim |
| Alcance | Local e uma camada central | Só aquele centro de dados | Local e a hierarquia do domínio |
| Liga com | Uma linha na configuração | Código | Uma opção no `fetch` |
| Bom para | Páginas e APIs públicas | Pedaços, POST, chave própria | Ser intermediário de outra API |

Pela documentação de dezembro de 2026, o **Workers Cache** é o caminho para a maioria dos casos.

## Workers Cache, em uma linha

```json trecho do wrangler.jsonc
{
  "cache": { "enabled": true }
}
```

Depois disso, quem manda é o cabeçalho que você já conhece: `Cache-Control: public, max-age=300`. No acerto, a Cloudflare devolve a cópia **sem chamar o Worker**, e não há processamento. O pedido em si continua contando no preço.

Ele não guarda respostas com `Set-Cookie`, pedidos com `Authorization` nem métodos diferentes de GET e HEAD. O `wrangler dev` **não imita** esse cache: teste numa versão publicada, olhando o [`Cf-Cache-Status`](/conceitos/cf-cache-status).

## Cache API, passo a passo

Esta funciona no seu computador. O Worker monta um relatório "demorado" e guarda por alguns segundos:

```js index.js
const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms));
let montagens = 0;

async function montarRelatorio(cidade) {
  montagens++;
  await dormir(300);                                       // faz o papel do banco lento
  return Response.json({ cidade, montagem: montagens }, {
    headers: { "cache-control": "public, max-age=2" },
  });
}

export default {
  async fetch(request, env, ctx) {
    const cidade = new URL(request.url).searchParams.get("cidade") ?? "recife";
    const chave = new Request(`https://cache.interno/relatorio/${cidade.toLowerCase()}`);
    const cache = caches.default;

    let resposta = await cache.match(chave);
    const acertou = Boolean(resposta);
    if (!resposta) {
      resposta = await montarRelatorio(cidade);
      ctx.waitUntil(cache.put(chave, resposta.clone()));   // guarda sem fazer a pessoa esperar
    }
    resposta = new Response(resposta.body, resposta);
    resposta.headers.set("x-cache", acertou ? "HIT" : "MISS");
    return resposta;
  },
};
```

```text primeira, segunda, outra cidade, e depois do prazo
lento  MISS {"cidade":"recife","montagem":1}
rápido HIT {"cidade":"recife","montagem":1}
lento  MISS {"cidade":"olinda","montagem":2}
lento  MISS {"cidade":"recife","montagem":3}
```

O segundo pedido tinha `Recife` com maiúscula e um `utm` no final. Acertou mesmo assim, porque a **chave** foi montada só com o que muda a resposta.

## Buscar em outro servidor e guardar

```js trecho
const resposta = await fetch("https://api.exemplo.com.br/cotacao", {
  cf: { cacheTtl: 60, cacheEverything: true },
});
```

Aqui o seu Worker roda sempre, e o servidor de lá é poupado.

```ramos
Qual usar?
Pergunte o que se repete
A resposta inteira é igual para todos -> Workers Cache
Só um pedaço caro é igual -> Cache API
Eu repasso dados de outra API -> fetch com cf
Preciso ler o mesmo valor no mundo todo -> KV
É de uma pessoa só -> não guarde
```

## O que a Cache API não faz

- Ela **não se espalha**. Uma cópia feita em Fortaleza não existe em Porto Alegre.
- Ela pode **esquecer antes do prazo**, se o lugar encher.
- No editor do painel, ela não tem efeito. A documentação cita o domínio próprio como o lugar onde funciona.

Por isso o código sempre precisa saber montar a resposta do zero.

> [!nao] Guarde com `waitUntil`
>
> `cache.put` leva alguns milésimos. Dentro do [`ctx.waitUntil`](/conceitos/waituntil), a pessoa recebe a resposta e a gravação termina depois. Sem o `waitUntil` e sem o `await`, a gravação pode ser cancelada no meio.

> [!atencao] A página do outro
>
> Se a chave é só o endereço e a página mostra "Olá, Ana", todos passam a ver a Ana. Antes de guardar, pergunte: **isto é igual para qualquer pessoa?** Na dúvida, responda com `Cache-Control: private, no-store`.
