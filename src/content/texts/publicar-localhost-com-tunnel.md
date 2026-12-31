> [!definicao]
>
> O **Quick Tunnel** cria um **endereço público temporário** que leva ao programa rodando no seu computador. Não pede conta, cartão nem domínio. Fechou o comando, o endereço deixa de existir.

> [!analogia] A janela emprestada
>
> Você quer mostrar a maquete a um cliente, mas ela está na sua garagem. O vizinho da avenida empresta **a vitrine dele por uma hora**. O cliente olha pela vitrine e vê a sua maquete. Terminou a conversa, a cortina fecha.

```animacao
vitrine-emprestada-cloudflare
```

## Quando isso ajuda

| Situação | Por que o localhost não serve |
| --- | --- |
| Mostrar a tela a um cliente | Ele não está na sua rede |
| Testar no celular pela rede móvel | O celular não enxerga a sua máquina |
| Receber um **aviso** (*webhook*) de pagamento | O serviço precisa de um endereço público |
| Conferir HTTPS de verdade | O endereço já vem com certificado |

## O comando

Com o seu programa rodando na porta 8080:

```text no terminal
cloudflared tunnel --url http://localhost:8080
```

Aparece um endereço como `https://quatro-palavras-sorteadas.trycloudflare.com`. Mande esse link. Para encerrar, aperte `Ctrl + C`.

Este comando **não foi executado** para escrever o artigo, porque ele expõe a máquina à internet. O que segue veio da documentação oficial.

## Prepare o programa antes

Antes de publicar, deixe o programa pronto para ser visto por estranhos. Este servidor aceita só os endereços que você quer mostrar e pede uma senha descartável:

```js mostrar.mjs
import http from "node:http";
const SENHA = process.env.SENHA_DO_TESTE;
const liberado = ["/", "/aviso"];

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://local");
  if (!liberado.includes(url.pathname)) return res.writeHead(404).end("não existe\n");
  if (url.searchParams.get("senha") !== SENHA) return res.writeHead(401).end("falta a senha\n");
  let corpo = "";
  for await (const parte of req) corpo += parte;
  if (corpo) console.log("aviso recebido:", corpo);
  res.end("ok\n");
}).listen(5111, "127.0.0.1");
```

```text testando antes de abrir para fora
falta a senha
ok
não existe
ok
```

O servidor está em `127.0.0.1`, e não em `0.0.0.0`. Assim só o túnel chega até ele, e não os outros aparelhos do seu Wi-Fi.

## Só para quem você escolher

A partir da versão **2026.9.2** do `cloudflared`, dá para pedir confirmação por e-mail:

```text no terminal
cloudflared tunnel --url http://localhost:8080 --allowed-mail cliente@exemplo.com.br
```

Quem abre o link digita o e-mail e recebe um **código de uso único**. Essa pessoa também não precisa de conta. Um serviço automático, como um aviso de pagamento, não consegue passar por isso.

## Os limites

Pela documentação de dezembro de 2026:

- sem garantia de ficar no ar;
- até **200 pedidos ao mesmo tempo**; o seguinte recebe 429;
- não aceita *Server-Sent Events*, aquela resposta que chega aos poucos;
- o endereço muda toda vez.

```ramos
Quick Tunnel basta?
Pense em quanto tempo o endereço precisa durar
Uma reunião -> sim
Um dia de testes com aviso de pagamento -> sim, trocando o endereço no serviço
Um endereço que não muda -> túnel com nome e domínio
Produção -> túnel com nome, rodando como serviço
```

> [!nao] O endereço vai para os logs dos outros
>
> O serviço de pagamento, o aplicativo de mensagem e o navegador do cliente guardam o link. Enquanto o comando roda, o link vale. Feche assim que terminar.

> [!atencao] Cuidado com o que mais roda aí
>
> O modo de desenvolvimento de muitos programas mostra erros com pedaços do código, caminhos e variáveis. Antes de abrir, rode a versão de produção, use um banco de teste e **nunca** publique a sua cópia do banco real.
