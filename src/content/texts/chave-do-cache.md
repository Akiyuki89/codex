> [!definicao]
>
> A **chave do cache** é o nome que a borda dá a cada cópia. Se dois pedidos geram a **mesma chave**, o segundo aproveita a cópia do primeiro. Se geram chaves diferentes, cada um tem a sua.

> [!analogia] O guarda-volumes da rodoviária
>
> Cada mala ganha uma **ficha**. Se a atendente escrever na ficha até a cor da camisa do dono, a mesma pessoa de camisa trocada não acha a mala. Se escrever só "mala preta", **entrega a mala de outro**. A ficha boa tem o necessário.

```animacao
ficha-do-guarda-volumes-cloudflare
```

## O que entra na chave

Sem configurar nada, a chave da Cloudflare junta:

- o **esquema** usado para falar com a sua origem, `http` ou `https`;
- o **nome** do site;
- o **caminho** e **tudo o que vem depois do "?"**;
- o cabeçalho `Origin` e alguns poucos ligados a proxies.

O navegador, o país e os cookies **não** entram. Por isso, uma página que muda conforme o cookie não pode ir para o cache sem cuidado.

## O estrago das marcas de campanha

Um anúncio leva a pessoa para `/foto.jpg?utm_source=insta`. A foto é a mesma, mas o endereço mudou. Este programa pede a mesma foto 60 vezes, com marcas variadas, e conta quantas chegaram à origem:

```js campanha.js
const marcas = ["insta", "zap", "email"];
let copia = 0;
for (let i = 0; i < 60; i++) {
  const url = `http://127.0.0.1:4561/foto.jpg?utm_source=${marcas[i % 3]}&utm_id=${i % 20}`;
  const r = await fetch(url);
  await r.text();
  if (r.headers.get("cf-cache-status") === "HIT") copia++;
}
console.log(`${copia} de 60 vieram da cópia (${Math.round(copia / 60 * 100)}%)`);
```

```text chave padrão, no proxy de brinquedo
0 de 60 vieram da cópia (0%)
```

Nenhuma: três canais e vinte campanhas deram 60 endereços diferentes, e cada um virou uma cópia. Agora ignorando o que vem depois do "?":

```text ignorando a query string
59 de 60 vieram da cópia (98%)
```

O proxy é uma imitação, mas a conta vale para qualquer cache: chave repetida é cópia aproveitada.

## O que dá para ajustar

Os ajustes ficam em uma [Cache Rule](/conceitos/cache-rules), no item **Cache Key**. A oferta por plano, em dezembro de 2026:

| Ajuste | Planos |
| --- | --- |
| Ignorar tudo depois do "?" | Todos |
| Pôr os parâmetros em ordem (`?a=1&b=2` igual a `?b=2&a=1`) | Todos |
| Separar por tipo de aparelho: celular, tablet, computador | Todos |
| *Cache deception armor*, que confere se o tipo bate com a extensão | Todos |
| Escolher quais parâmetros contam | Enterprise |
| Incluir cabeçalho, cookie, país ou idioma | Enterprise |

Há ainda o **Caching level**, em **Caching > Configuration**, que vale para o domínio inteiro. A opção **Ignore Query String** dele só age em extensões estáticas.

## Quando o "?" importa

Ignorar tudo é ótimo para fotos e perigoso para o resto:

| Endereço | Pode ignorar o "?"? |
| --- | --- |
| `/foto.jpg?utm_source=insta` | Sim |
| `/app.js?v=12` | Só se você não usa o `v` para trocar de versão |
| `/busca?q=bolo` | Não, cada busca é outra página |
| `/foto.jpg?largura=300` | Não, são imagens diferentes |

No plano grátis, a saída para páginas com `utm_` é limitar a regra que ignora o "?" aos caminhos em que ele nunca muda o conteúdo.

## Separar por aparelho

Ligue apenas se o seu servidor entrega **HTML diferente** para celular e computador. Se o site é um só e se ajusta por CSS, separar triplica as cópias e corta o aproveitamento, sem ganho nenhum.

> [!nao] Pôr cookie na chave para resolver login
>
> Uma cópia por pessoa não é cache, é desperdício, e um erro na chave mostra os dados de um para outro. Página de pessoa logada [não se guarda](/conceitos/nao-guardar-pagina-com-login).

> [!atencao] Mudar o modo de SSL esvazia o cache
>
> O esquema da origem faz parte da chave. Ao passar de [Flexible para Full](/conceitos/evitar-o-modo-flexible), as chaves mudam de `http` para `https`, e tudo começa em `MISS`. Faça a troca em horário calmo.
