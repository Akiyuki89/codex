> [!definicao]
>
> Existem duas guardas entre o visitante e o seu servidor. O **tempo na borda** (*Edge TTL*) manda na cópia da Cloudflare. O **tempo no navegador** (*Browser TTL*) manda na cópia que fica no aparelho da pessoa.

> [!analogia] O cardápio na parede e o folheto no bolso
>
> O restaurante mudou o preço. O cardápio da **parede** ele troca em um minuto. O **folheto** que o cliente levou para casa, ninguém troca: só quando ele voltar e pegar outro. Por isso o folheto tem validade curta.

```animacao
folheto-no-bolso-cloudflare
```

## Quem controla o quê

| Guarda | Onde fica | Você consegue limpar? | Serve a quem |
| --- | --- | --- | --- |
| Navegador | No aparelho da pessoa | Não | Só a ela |
| Borda | Nos computadores da Cloudflare | Sim, na hora | A todos da região |

Quando a cópia do navegador vale, nem existe pedido. É a guarda mais rápida de todas, e a mais teimosa.

## Separando os dois pela origem

Três jeitos de escrever, do mais comum ao mais específico:

```js servidor.js
import http from "node:http";

const respostas = {
  "/um.css":   { "Cache-Control": "max-age=60" },
  "/dois.css": { "Cache-Control": "max-age=60, s-maxage=86400" },
  "/tres.css": { "Cache-Control": "max-age=60", "Cloudflare-CDN-Cache-Control": "max-age=86400" },
};

http.createServer((q, r) => {
  r.writeHead(200, respostas[q.url] ?? {}).end("ok\n");
}).listen(4552, "127.0.0.1");
```

O que o servidor manda:

```text direto da origem
/um.css
  Cache-Control: max-age=60
/dois.css
  Cache-Control: max-age=60, s-maxage=86400
/tres.css
  Cache-Control: max-age=60
  Cloudflare-CDN-Cache-Control: max-age=86400
```

E o que chega ao visitante depois do proxy de brinquedo, que imita a regra da documentação:

```text depois da borda
/um.css
  cache-control: max-age=60
/dois.css
  cache-control: max-age=60, s-maxage=86400
/tres.css
  cache-control: max-age=60
```

| Endereço | Na borda | No navegador |
| --- | --- | --- |
| `/um.css` | 60 segundos | 60 segundos |
| `/dois.css` | 1 dia | 60 segundos |
| `/tres.css` | 1 dia | 60 segundos |

O cabeçalho `Cloudflare-CDN-Cache-Control` ficou na borda e não seguiu viagem. Existe também o `CDN-Cache-Control`, sem o primeiro nome: ele vale para qualquer CDN no caminho e segue até o fim. Se vierem os três, a Cloudflare obedece ao mais específico.

## O Browser Cache TTL do painel

Há um ajuste para o domínio inteiro, no painel, em **Caching > Configuration**. Ele começa em **4 horas** e surpreende muita gente. Segundo a documentação, ele troca o prazo do navegador em dois casos:

- quando a origem **não mandou** `Cache-Control` nem `Expires`;
- quando a origem mandou um prazo **menor** que o do painel.

Ou seja: você escreve `max-age=60` e o visitante recebe 14.400. Para a origem mandar de verdade, escolha **Respect Existing Headers**.

## O Edge TTL por regra

O tempo da borda também pode sair de uma [Cache Rule](/conceitos/cache-rules), que passa por cima da origem. O mínimo muda por plano, em dezembro de 2026:

| Plano | Menor Edge TTL em uma regra |
| --- | --- |
| Free | 2 horas |
| Pro | 1 hora |
| Business e Enterprise | 1 segundo |

A documentação fala do mínimo de 2 horas para o Edge TTL em regra. Se a sua origem manda um prazo menor no cabeçalho, confira no `cf-cache-status` do seu site o que acontece de verdade.

## Que prazo escolher

```ramos
Escolhendo o par de prazos
O endereço muda quando o conteúdo muda?
Sim, tem hash no nome -> um ano nos dois
Não, mas eu limpo a borda quando publico -> navegador curto, borda longa
Não, e ninguém limpa nada -> curto nos dois
É de uma pessoa só -> não guardar
```

> [!nao] Limpar a Cloudflare e o visitante continuar vendo o velho
>
> A limpeza não alcança o navegador. Se o prazo de lá era de 4 horas, a pessoa espera 4 horas ou recarrega forçando. Por isso o prazo do navegador deve ser o menor dos dois.

> [!atencao] O detalhe do s-maxage
>
> Pela norma do HTTP, quem recebe `s-maxage` não pode entregar cópia vencida sem conferir. Ele desliga o truque de [servir a versão antiga enquanto atualiza](/conceitos/stale-while-revalidate-na-cloudflare). Para usar os dois juntos, prefira o `Cloudflare-CDN-Cache-Control`.
