> [!definicao]
>
> **stale-while-revalidate** é uma instrução do `Cache-Control` que permite entregar a cópia **recém-vencida** na hora, enquanto a nova é buscada **por trás**. *Stale* quer dizer "passado", como pão de ontem.

> [!analogia] O pão de queijo da vitrine
>
> A fornada das dez acabou de passar do ponto. O balconista **serve o que está ali** e avisa a cozinha para assar mais. Ninguém fica na fila olhando o forno. O próximo cliente já pega o quente.

```animacao
pao-de-queijo-na-vitrine-cloudflare
```

## Quem paga a espera

Uma página fica guardada por 60 segundos e demora 1 segundo para ser montada. A cada minuto, a cópia vence, e **alguém** é o primeiro a chegar depois. Essa pessoa espera a montagem inteira.

A instrução tem este formato:

```text cabeçalho da origem
Cache-Control: max-age=60, stale-while-revalidate=600
```

Lê-se: a cópia vale por **60 segundos**. Nos **600 seguintes**, pode ser entregue vencida, desde que alguém vá buscar a nova. Depois disso, ela não serve mais.

## Medindo a espera

A origem demora 0,8 segundo. O prazo é de 1 segundo, para o teste não demorar:

```js origem.js
import http from "node:http";
let versao = 0;

http.createServer(async (q, r) => {
  await new Promise((ok) => setTimeout(ok, 800));
  const extra = q.url === "/com.css" ? ", stale-while-revalidate=30" : "";
  r.setHeader("Cache-Control", "max-age=1" + extra);
  r.end("v" + ++versao);
}).listen(4602, "127.0.0.1");
```

Sem a instrução:

```text no proxy de brinquedo
primeira   MISS      esperou 0.8 s
venceu     EXPIRED   esperou 0.8 s
depois     HIT       esperou 0.0 s
```

Com ela:

```text no proxy de brinquedo
primeira   MISS      esperou 0.8 s
venceu     UPDATING  esperou 0.0 s
depois     HIT       esperou 0.0 s
```

A segunda visita recebeu a cópia velha sem esperar, com o status `UPDATING`. A terceira já pegou a nova.

Na Cloudflare funciona assim para **todos** os pedidos durante a troca: a busca acontece por trás, e ninguém fica parado. A documentação registra que, antes, o primeiro visitante ainda esperava. Textos antigos descrevem esse comportamento.

## Quando a origem cai

Há uma irmã, para emergências:

```text cabeçalho da origem
Cache-Control: max-age=60, stale-while-revalidate=600, stale-if-error=86400
```

**stale-if-error** permite usar a cópia vencida quando a origem responde com erro `500`, `502`, `503` ou `504`. Neste exemplo, por até um dia. Quem lê o blog nem percebe que o servidor caiu.

Ela é ignorada se o [Always Online](/conceitos/always-online) estiver ligado, porque os dois cuidam do mesmo problema.

## O que desliga

Pela norma do HTTP, estas instruções proíbem entregar cópia vencida:

| Instrução junto | Resultado |
| --- | --- |
| `s-maxage` | Volta a esperar, com `EXPIRED` |
| `must-revalidate` ou `proxy-revalidate` | Volta a esperar |
| `no-cache` | Confere sempre, antes de entregar |

O `s-maxage` é o que mais pega gente, porque parece inofensivo. Se você quer um tempo na borda, outro no navegador **e** o truque da cópia velha, separe os cabeçalhos:

```text cabeçalhos da origem
Cache-Control: max-age=0
Cloudflare-CDN-Cache-Control: max-age=60, stale-while-revalidate=600
```

## Onde usar

| Conteúdo | Usar? |
| --- | --- |
| Blog, vitrine, notícia | Sim |
| Lista de comentários públicos | Sim, com janela curta |
| Preço na página de pagamento | Não |
| Estoque do último item | Não |
| Página de uma pessoa | Não vai para o cache de jeito nenhum |

A pergunta é: *faz mal ver isto com um minuto de atraso?*

> [!nao] Site com poucas visitas
>
> A troca só começa quando **alguém pede**. Se a página recebe uma visita por hora, a pessoa sempre vê a versão de uma hora atrás. Deixe a janela curta ou [limpe ao publicar](/conceitos/limpar-o-cache-da-cloudflare).

> [!atencao] Desligando sem mexer na origem
>
> Em uma [Cache Rule](/conceitos/cache-rules), o ajuste **Serve stale content while revalidating** proíbe a entrega de cópia vencida, mesmo que a origem peça.
