> [!definicao]
>
> O **Cloudflare Tunnel** publica um serviço **sem abrir porta nenhuma** no seu servidor. Um programa chamado **`cloudflared`** roda ao lado dele e **liga para a Cloudflare**. Essa ligação fica aberta, e as visitas chegam por ela.

> [!analogia] O funcionário que telefona
>
> A fábrica não tem número na lista, e ninguém consegue ligar para lá. Um funcionário **telefona para a central** e fica na linha. Quando um cliente quer falar com a fábrica, a central **passa a chamada** por aquela linha já aberta.

```animacao
linha-aberta-cloudflare
```

## Do jeito comum e com túnel

| | Porta aberta | Tunnel |
| --- | --- | --- |
| Quem inicia a conexão | A Cloudflare | **O seu servidor** |
| IP público | Precisa | Não precisa |
| Porta no firewall | 443 aberta | **Nenhuma** de entrada |
| Quem descobre o IP | Pode bater direto | Não encontra nada |
| Em casa, atrás da operadora | Costuma ser impossível | Funciona |

A última linha importa no Brasil. Muitas operadoras colocam vários clientes atrás do mesmo IP (o **CGNAT**), e abrir porta no roteador não adianta.

## Vendo a ideia em código

Este modelo tem três partes. A **borda** recebe visitas e ligações. O **agente** faz o papel do `cloudflared`: ele **sai** da rede e fica na linha. O **serviço** só escuta localmente.

```js borda.mjs
import net from "node:net";
const linhas = [];   // ligações feitas pelo agente, à espera
net.createServer((agente) => linhas.push(agente)).listen(5102, "127.0.0.1");
net.createServer((visita) => {
  const linha = linhas.shift();
  if (!linha) return visita.end("HTTP/1.1 530 Sem tunel\r\nContent-Length: 11\r\nConnection: close\r\n\r\nerro 1033\r\n");
  visita.pipe(linha).pipe(visita);
}).listen(5101, "127.0.0.1");
```

```js servico.mjs
import http from "node:http";
http.createServer((q, r) => r.end("oi, sou o serviço escondido\n")).listen(5103, "127.0.0.1");
```

```js agente.mjs
import net from "node:net";
function ligar() {
  const linha = net.connect(5102, "127.0.0.1");
  linha.once("data", (pedido) => {
    ligar();                                   // deixa outra linha pronta
    const local = net.connect(5103, "127.0.0.1");
    local.write(pedido);
    linha.pipe(local).pipe(linha);
  });
}
ligar();
```

```text antes e depois de o agente ligar
sem agente:
erro 1033
com agente:
oi, sou o serviço escondido
oi, sou o serviço escondido
```

O `agente.mjs` **não escuta** em porta nenhuma: ele só faz chamadas de saída. Mesmo assim, as visitas chegam. No produto de verdade, a ligação é criptografada, usa o protocolo QUIC e recebe todas as proteções da borda.

## O que o `cloudflared` mantém

Cada cópia do programa abre **quatro conexões**, para pelo menos **dois** centros de dados. Se uma cai, as outras seguram. Ele sai pela porta **7844**, em UDP ou TCP. É a única liberação de **saída** que o firewall precisa.

**O caminho de uma visita**

```fluxo
O visitante pede app.exemplo.com.br
O DNS leva à borda da Cloudflare
A borda aplica WAF, cache e regras
O pedido desce pela conexão que já estava aberta
O cloudflared entrega ao serviço em localhost
```

## O que dá para publicar

HTTP e HTTPS funcionam em qualquer navegador. SSH, RDP, SMB e outros serviços TCP também passam, mas quem acessa precisa do `cloudflared` na própria máquina ou de uma página de acesso da Cloudflare.

## Tunnel, Mesh ou Workers VPC?

Pela documentação de dezembro de 2026, há quatro conectores, cada um para uma situação:

| Quero | Use |
| --- | --- |
| Publicar um site ou API num domínio | **Tunnel** |
| Ligar aparelhos e servidores em rede privada | [Mesh](/conceitos/cloudflare-mesh) |
| Um Worker chamar o meu banco privado | [Workers VPC](/conceitos/workers-vpc) |
| Ligar escritórios inteiros | [Cloudflare WAN](/conceitos/cloudflare-wan-e-magic-transit) |

> [!nao] Vídeo e arquivo grande
>
> Nos planos comuns, os termos de uso pedem um serviço próprio para distribuir vídeo e grandes volumes de arquivo, como o [Stream](/conceitos/cloudflare-stream) ou o [R2](/conceitos/r2-da-cloudflare). O túnel não é o lugar para uma locadora de filmes.

> [!atencao] Sem porta não quer dizer sem público
>
> Um nome publicado pelo túnel é **um endereço comum da internet**. Se o painel do banco está nele sem senha, qualquer um abre. Ponha o [Cloudflare Access](/conceitos/cloudflare-access) na frente de tudo o que é interno.
