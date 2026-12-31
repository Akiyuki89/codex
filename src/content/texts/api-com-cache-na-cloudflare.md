> [!definicao]
>
> Muitas APIs respondem **a mesma coisa** a todos: catálogo, preços, lista de cidades. Esta receita guarda essas respostas na borda por alguns segundos ou minutos. O banco passa a trabalhar uma vez, em vez de mil.

> [!analogia] A garrafa térmica
>
> No escritório, ninguém passa um café novo **para cada xícara**. Passa-se uma garrafa, e todos se servem. Acabou ou esfriou? Passa outra. Mas o remédio de uma pessoa não vai na garrafa de todos. Saber separar os dois é o centro desta receita.

```animacao
garrafa-termica-cloudflare
```

## O que pode e o que não pode

```ramos
A resposta é igual para todo mundo?
Sim, e muda pouco: catálogo -> guarde por minutos
Sim, e muda rápido: placar -> guarde por 5 segundos
Depende de quem pede: meus pedidos -> nunca
Muda algo: comprar, salvar -> nunca
```

Até cinco segundos ajudam. Com 200 pedidos por segundo, 5 segundos de cache viram **um** em vez de mil.

## O Worker

```js index.js
const PARAMETROS = ["categoria", "pagina"]; // só estes mudam a resposta

function chave(url, versao) {
  const limpa = new URL(url.pathname, url.origin);
  limpa.searchParams.set("v", versao);
  for (const nome of PARAMETROS) {
    const valor = url.searchParams.get(nome);
    if (valor) limpa.searchParams.set(nome, valor.toLowerCase());
  }
  return new Request(limpa);
}

export default {
  async fetch(pedido, env, ctx) {
    const url = new URL(pedido.url);
    const pessoal = pedido.headers.has("authorization") || pedido.headers.has("cookie");
    if (pedido.method !== "GET" || pessoal || !url.pathname.startsWith("/catalogo")) {
      return fetch(env.ORIGEM + url.pathname + url.search, pedido);
    }

    const cache = caches.default;
    const k = chave(url, env.VERSAO);
    const guardada = await cache.match(k);
    if (guardada) return marca(guardada, "HIT");

    const nova = await fetch(env.ORIGEM + url.pathname + url.search);
    if (!nova.ok) return marca(nova, "NAO-GUARDADA");

    const copia = new Response(nova.body, nova);
    copia.headers.set("cache-control", "public, max-age=60");
    copia.headers.delete("set-cookie");
    ctx.waitUntil(cache.put(k, copia.clone()));
    return marca(copia, "MISS");
  },
};

function marca(resposta, estado) {
  const r = new Response(resposta.body, resposta);
  r.headers.set("x-borda", estado);
  return r;
}
```

## Quem divide a mesma cópia

Pedi o mesmo catálogo de jeitos diferentes. A origem é de mentira e demora 40 ms:

```text simulação local: a chave em ação
/catalogo?categoria=bolos&pagina=1             MISS
/catalogo?pagina=1&categoria=Bolos             HIT
/catalogo?categoria=bolos&pagina=1&utm_source=x HIT
/catalogo?categoria=quebra                     NAO-GUARDADA
/catalogo?categoria=quebra                     NAO-GUARDADA
/catalogo?categoria=bolos&pagina=1             direto na origem
```

- Trocar a ordem ou a letra maiúscula **não** cria outra cópia.
- O `utm_source` de campanha também não.
- Resposta com erro **não** foi guardada. Guardar um 503 por um minuto espalha o problema.
- Com cookie de sessão, foi direto à origem.

## O quanto o banco descansa

```text simulação local: 200 pedidos depois do primeiro
200 pedidos, metade em até 6.2 ms
chegaram à origem: 0
```

O tempo é o deste computador, sem a internet no meio. O número que vale é o segundo.

## Invalidar

- **Um endereço**: [limpeza por URL](/conceitos/limpar-o-cache-da-cloudflare) não acha uma chave montada por código. Use `cache.delete` com a mesma chave. Ele age **só no ponto da rede** que atendeu.
- **Tudo**: mude `VERSAO` de `1` para `2` e publique. As cópias velhas ficam órfãs e somem com o tempo.
- **Nada**: escolha uma validade curta e aceite um minuto de atraso. Na maioria dos casos, é a melhor resposta.

## Sem escrever código

Se a API já responde com `Cache-Control` correto, uma [Cache Rule](/conceitos/cache-rules) para `/catalogo*`, com "elegível para cache" ligado, resolve quase tudo. O Worker vale a pena quando a **chave** precisa de lógica.

> [!nao] O teste que evita vazamento
>
> Antes de publicar, entre com **duas contas** e abra a mesma rota nas duas. Se a segunda vir dado da primeira, a rota não podia estar no cache. Faça isso em toda rota nova.

> [!atencao] Igual para todos? Guarde
>
> Chave limpa, erro de fora, validade curta e nunca com login. O banco agradece.
