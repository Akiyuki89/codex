> [!definicao]
>
> O que copiar, o que ler e o que conferir quando o assunto é cache. Cada bloco leva ao artigo que explica.

## O cabeçalho para cada caso

| Conteúdo | `Cache-Control` |
| --- | --- |
| Arquivo com hash (`app.9f3a.js`) | `public, max-age=31536000, immutable` |
| Imagem de nome fixo | `public, max-age=3600` |
| Página igual para todos | `public, max-age=0, s-maxage=300` |
| Página com login | `private, no-store` |
| API do momento | `no-store` |
| Pode mostrar velho enquanto busca | `max-age=60, stale-while-revalidate=600` |

`max-age` vale para todos. `s-maxage` vale só para a borda e ganha dele lá.

## O que é guardado sem pedir

Pela **extensão** do endereço, e não pelo tipo do conteúdo: `jpg`, `png`, `webp`, `css`, `js`, `woff2`, `pdf`, `zip` e outras. **Não** entram: `html`, `json` e endereço sem extensão. Para esses, crie uma [Cache Rule](/conceitos/cache-rules).

Se a origem não disser nada, a borda usa: 2 horas para `200`, `206` e `301`; 20 minutos para `302` e `303`; 3 minutos para `404` e `410`.

## Ler o cf-cache-status

| Valor | Quer dizer | Bom sinal? |
| --- | --- | --- |
| `HIT` | Veio da cópia | Sim |
| `REVALIDATED` | Venceu, mas a origem confirmou | Sim |
| `UPDATING` | Entregou a velha enquanto busca | Sim |
| `STALE` | A origem não respondeu; salvou o dia | Sim, mas olhe a origem |
| `MISS` | Não tinha; agora tem | Na primeira vez |
| `EXPIRED` | Venceu e foi buscar | Se for demais, aumente o prazo |
| `BYPASS` | Podia, e algo impediu | Procure `Set-Cookie`, `private` ou uma regra |
| `DYNAMIC` | Nem é candidato | Crie uma regra, se quiser |

## Conferir

```bash
u=https://exemplo.com.br/tema.css
for i in 1 2; do curl -s -o /dev/null -D - "$u" | grep -iE '^(cf-cache-status|age|cache-control):'; done
```

O mesmo teste, num arquivo do site da própria Cloudflare:

```text consulta real em dezembro de 2026
cache-control: public, max-age=0, must-revalidate
cf-cache-status: HIT
```

O `max-age=0` é a ordem ao **navegador**: pergunte sempre. A cópia da borda segue outra regra, definida por eles, e por isso veio HIT.

## Não deu HIT? Nesta ordem

**Do mais comum ao mais raro**

```fluxo
Pediu duas vezes, no mesmo lugar?
É GET, sem cookie de login?
A extensão está na lista, ou há regra?
A origem manda Set-Cookie, private ou no-store?
Uma regra mais abaixo desligou?
Development Mode está ligado?
O endereço muda a cada visita (utm, data)?
```

## Limpar

```bash
curl -X POST "https://api.cloudflare.com/client/v4/zones/$ZONA/purge_cache" \
  -H "Authorization: Bearer $TOKEN" --json '{"files":["https://www.exemplo.com.br/tema.css"]}'
```

| Corpo | Limpa |
| --- | --- |
| `{"files":[...]}` | Endereços exatos |
| `{"prefixes":["www.exemplo.com.br/blog/"]}` | Um caminho |
| `{"hosts":["loja.exemplo.com.br"]}` | Um nome |
| `{"tags":["produto-42"]}` | Uma etiqueta |
| `{"purge_everything":true}` | Tudo |

Em dezembro de 2026, todas as formas existiam em todos os planos; mudava a velocidade permitida. Veja [limpar o cache](/conceitos/limpar-o-cache-da-cloudflare).

## Receitas de regra

| Quero | Condição | Ação |
| --- | --- | --- |
| Guardar o blog | `starts_with(http.request.uri.path, "/blog/")` | Eligible, 2 horas na borda |
| Nunca o painel | `starts_with(http.request.uri.path, "/admin")` | Bypass, **por último** na lista |
| Ignorar quem está logado | `http.cookie contains "sessao="` | Bypass |

Quando duas regras servem, vale a **última** para cada ajuste.

## No Worker

```js trecho
const guardada = await caches.default.match(pedido);
if (guardada) return guardada;
const nova = new Response(corpo, { headers: { "cache-control": "public, max-age=60" } });
ctx.waitUntil(caches.default.put(pedido, nova.clone()));
return nova;
```

A Cache API guarda **só no ponto da rede** que atendeu. A documentação garante o funcionamento em domínio próprio, e avisa que no editor do painel e no Playground ela não tem efeito.

> [!nao] O erro que vaza dado
>
> Página com nome, carrinho ou saldo no cache mostra a vida de um cliente a outro. Na dúvida, `private, no-store`. Veja [não guardar página com login](/conceitos/nao-guardar-pagina-com-login).

> [!atencao] Mude o nome em vez de limpar
>
> Com hash no nome do arquivo, publicar já é limpar. A cópia velha fica sem uso, e ninguém vê estilo antigo com página nova.
