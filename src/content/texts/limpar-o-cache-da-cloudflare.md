> [!definicao]
>
> **Limpar** (*purge*) é mandar a Cloudflare **jogar fora** uma cópia antes do prazo. O próximo pedido vai à origem e guarda a versão nova.

> [!analogia] O mural do condomínio
>
> O aviso da assembleia mudou de horário. A síndica troca **aquele papel**. Ela não arranca o mural inteiro, porque aí alguém teria de reescrever os outros trinta avisos no mesmo dia.

```animacao
aviso-do-mural-cloudflare
```

## As cinco formas

| Forma | Joga fora | Quando usar |
| --- | --- | --- |
| **URL** | Um endereço exato | Trocou um arquivo |
| **Tag** | Tudo o que tem uma etiqueta | O produto 42 aparece em dez páginas |
| **Prefix** | Tudo abaixo de um caminho | Mudou a pasta `/blog/` |
| **Hostname** | Tudo de um nome | Mudou o site `loja.` inteiro |
| **Everything** | O domínio inteiro | Nada mais resolve |

Em dezembro de 2026, as cinco estão em **todos os planos**, inclusive o grátis. Textos antigos dizem que tag e prefixo são só do Enterprise; isso mudou.

## No painel

Vá em **Caching > Configuration**. Em **Purge Cache**, escolha **Custom Purge** para as formas com alvo ou **Purge Everything** para o domínio inteiro. No modo URL, escreva o endereço completo, com `https://`.

## Etiquetas

A forma mais prática para um site que muda sempre. A origem põe um cabeçalho com os assuntos daquela página:

```js origem.js
import http from "node:http";

const paginas = {
  "/produtos/42": "produto-42",
  "/vitrine":     "produto-42,produto-7",
  "/produtos/7":  "produto-7",
};

http.createServer((q, r) => {
  r.setHeader("Cache-Control", "s-maxage=3600");
  r.setHeader("Cache-Tag", paginas[q.url] ?? "outros");
  r.end("pagina " + q.url);
}).listen(4582, "127.0.0.1");
```

O preço do produto 42 mudou. Limpando só a etiqueta dele, no proxy de brinquedo:

```text o que cada página responde
antes de limpar
/produtos/42   HIT
/vitrine       HIT
/produtos/7    HIT

depois de limpar a tag produto-42
/produtos/42   MISS
/vitrine       MISS
/produtos/7    HIT
```

Duas páginas foram renovadas e a terceira nem sentiu. Você não precisou lembrar que o produto aparecia na vitrine. A Cloudflare retira o `Cache-Tag` antes de entregar ao visitante. Cada arquivo pode ter até 1.000 etiquetas, sem espaço no nome.

## Pela API, no final da publicação

O formato abaixo vem da documentação. Ele precisa de um [token de API](/conceitos/tokens-de-api-da-cloudflare) com a permissão de limpar o cache, e de mais nada:

```bash
curl -X POST "https://api.cloudflare.com/client/v4/zones/$ZONE_ID/purge_cache" \
  -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
  --json '{"tags":["produto-42"]}'
```

Troque o corpo conforme o caso:

| Corpo | Limpa |
| --- | --- |
| `{"files":["https://www.exemplo.com.br/tema.css"]}` | Endereços |
| `{"prefixes":["www.exemplo.com.br/blog/"]}` | Um caminho |
| `{"hosts":["loja.exemplo.com.br"]}` | Um nome |
| `{"purge_everything":true}` | Tudo |

## Limites

Eles valem para a **conta**, em dezembro de 2026:

| Plano | Tag, prefixo, nome e tudo | Endereços |
| --- | --- | --- |
| Free | 5 pedidos por minuto | 800 por segundo |
| Pro | 5 pedidos por segundo | 1.500 por segundo |
| Business | 10 pedidos por segundo | 1.500 por segundo |
| Enterprise | 50 pedidos por segundo | 3.000 por segundo |

Cada pedido leva até 100 itens. No Free, junte várias etiquetas em uma chamada em vez de chamar uma vez para cada.

## Limpar ou invalidar

Desde setembro de 2026 existe o **Invalidate**, um meio-termo. Ele marca a cópia como **vencida** em vez de jogá-la fora. No próximo pedido, a borda pergunta à origem se mudou; se a resposta for `304`, a cópia volta a valer sem baixar nada.

```ramos
Qual dos dois
O que aconteceu?
Mudei um arquivo só -> limpar por URL
Mudei alguns de um grupo grande -> invalidar por tag
Vazou algo que não podia -> limpar, nunca invalidar
A origem não manda ETag nem Last-Modified -> limpar, porque invalidar não ajuda
```

O terceiro caso importa: uma cópia invalidada ainda pode ser entregue se a origem estiver fora do ar.

> [!nao] Purge Everything em cada publicação
>
> Com tudo vazio, **todos** os pedidos vão à origem ao mesmo tempo, bem na hora em que ela acabou de reiniciar. Em site movimentado, isso derruba. Limpe por etiqueta ou por URL.

> [!atencao] O melhor é não precisar limpar
>
> Arquivos com hash no nome mudam de endereço quando mudam de conteúdo. Eles nunca precisam de limpeza. Sobra só o HTML, que é pouco.
