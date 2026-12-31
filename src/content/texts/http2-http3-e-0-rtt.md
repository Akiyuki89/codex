> [!definicao]
>
> O **protocolo** é o combinado de como o navegador e o servidor conversam. **HTTP/2** e **HTTP/3** são versões mais novas do mesmo HTTP, que perdem menos tempo no caminho. **0-RTT** é um atalho para quem está voltando.

> [!analogia] O drive-thru
>
> No jeito antigo, **um carro por vez** faz o pedido inteiro. No HTTP/2, a mesma janela atende **vários pedidos misturados**. No HTTP/3, se a batata de um atrasa, **os outros não esperam**. E o 0-RTT é o cliente de sempre, que já chega dizendo "o de costume".

```animacao
drive-thru-cloudflare
```

## Um pedido por vez ou todos juntos

No HTTP/1.1, cada conexão leva **um arquivo por vez**, e o navegador abre até seis por site. No HTTP/2, uma conexão leva todos.

Este servidor local demora 100 milésimos de segundo por arquivo, para imitar distância. A página tem 30 arquivos:

```js comparar.mjs
import http from "node:http";
import http2 from "node:http2";
const atraso = (r) => setTimeout(() => r.end("arquivo"), 100);

const um = http.createServer((q, r) => atraso(r)).listen(4811, "127.0.0.1");
const dois = http2.createServer((q, r) => atraso(r)).listen(4812, "127.0.0.1");
const arquivos = Array.from({ length: 30 }, (_, i) => `/a${i}.css`);
const medir = async (f) => { const t = performance.now(); await f(); return ((performance.now() - t) / 1000).toFixed(1) + " s"; };

const seis = new http.Agent({ maxSockets: 6 });
console.log("HTTP/1.1, seis conexões:", await medir(() => Promise.all(arquivos.map((path) =>
  new Promise((ok) => http.get({ port: 4811, host: "127.0.0.1", path, agent: seis }, (r) => r.resume().on("end", ok)))))));

const conexao = http2.connect("http://127.0.0.1:4812");
console.log("HTTP/2, uma conexão:    ", await medir(() => Promise.all(arquivos.map((path) =>
  new Promise((ok) => conexao.request({ ":path": path }).resume().on("end", ok).end())))));

conexao.close(); um.close(); dois.close();
```

O resultado:

```text saída
HTTP/1.1, seis conexões: 0.5 s
HTTP/2, uma conexão:     0.1 s
```

Trinta arquivos em grupos de seis são cinco rodadas. Juntos, é uma só.

## O que o HTTP/3 acrescenta

O HTTP/2 tem um ponto fraco. Ele corre sobre o **TCP**, que entrega tudo em ordem. Se um pacote se perde, **todos** os arquivos param até ele ser reenviado, mesmo os que já chegaram.

O HTTP/3 usa o **QUIC**, que corre sobre UDP e trata cada arquivo em separado. Perdeu um pedaço de um, só aquele espera. A diferença aparece no **celular**, com sinal ruim. Em fibra boa, quase não se nota.

O QUIC já traz a criptografia embutida: a conexão e o cadeado são combinados na mesma viagem.

## Quem usa o quê

O site avisa que aceita HTTP/3 em um cabeçalho, o **alt-svc**. O navegador lê e muda na próxima conexão:

```text o aviso, no site da Cloudflare
HTTP/2 200 
alt-svc: h3=":443"; ma=86400
```

`h3` é o HTTP/3, e `ma` é por quantos segundos o aviso vale. No navegador, a aba Rede tem a coluna **Protocolo**, que mostra `h2` ou `h3` em cada linha.

## Na Cloudflare

| Recurso | Como vem | Planos |
| --- | --- | --- |
| HTTP/2 com o visitante | Ligado | Todos; desligar, só do Pro para cima |
| HTTP/2 com a origem | Ligado | Todos |
| HTTP/3 com o visitante | Uma chave no painel | Todos |
| HTTP/3 com a origem | Ainda não existe | |
| 0-RTT | Desligado | Todos |

As chaves ficam em **Speed > Settings > Protocol Optimization**. O seu servidor não precisa saber falar HTTP/3: a [segunda viagem](/conceitos/https-em-duas-viagens) é outra conversa. Tudo isso exige HTTPS na borda.

## O atalho e o risco

Na primeira visita, navegador e servidor precisam combinar o cadeado antes do primeiro pedido. Com o **0-RTT**, quem já esteve lá manda o pedido **junto** com o cumprimento. *RTT* é o tempo de uma ida e volta.

O problema: esse primeiro pedido pode ser **copiado e reenviado** por alguém no caminho. Ele não consegue ler nem mudar, mas consegue repetir. Repetir "mostre a página" não faz mal. Repetir "transfira 100 reais", faz.

Por isso a Cloudflare só aceita `GET`, `HEAD` e `OPTIONS` no 0-RTT, e avisa a origem com o cabeçalho `Early-Data: 1`. Se algum endereço seu **muda dados com `GET`**, conserte antes de ligar. O artigo [idempotência de ponta a ponta](/conceitos/idempotencia-end-to-end) explica a ideia.

```ramos
Ligar o 0-RTT?
Que site é?
Blog, notícia, vitrine -> sim, o risco é mínimo
Aplicativo que só muda dados com POST -> sim, depois de conferir
Banco ou API com GET que altera algo -> não
```

> [!nao] Procurar a causa no protocolo cedo demais
>
> Trocar HTTP/2 por HTTP/3 economiza algumas dezenas de milésimos. Uma foto de 5 MB na capa custa segundos. Meça e resolva primeiro o que é maior.

> [!atencao] Junte menos arquivos
>
> Era costume colar todos os scripts em um só, para poupar pedidos. Com HTTP/2, vários arquivos menores custam pouco e envelhecem separados no cache. Não precisa exagerar para nenhum lado.
