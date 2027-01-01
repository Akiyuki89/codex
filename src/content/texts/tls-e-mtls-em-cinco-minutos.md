> [!definicao]
>
> **TLS** é o que faz o cadeado do navegador: cifra a conversa e prova que o site é ele mesmo. No **mTLS** (o "m" é de mútuo), os **dois lados** apresentam documento.

> [!analogia] O banco e o cofre
>
> No balcão, você confia no banco pela fachada e pelo crachá do atendente: **só ele** se identifica. Para entrar no cofre, o segurança pede o **seu** documento, e você confere o dele. Os dois se provam antes de a porta abrir.

```animacao
porta-do-cofre-istio
```

## As quatro palavras

| Palavra | O que é |
| --- | --- |
| **Certificado** | O documento: um nome, uma validade e uma chave pública |
| **Chave privada** | O segredo que prova que o documento é seu; nunca sai de casa |
| **Autoridade (CA)** | Quem assina os documentos, como o cartório |
| **Aperto de mãos** | O começo da conversa, em que os documentos são trocados |

## Veja acontecer

Vamos criar uma autoridade e dois documentos: um para o serviço `frete` e outro para o `site`.

```bash
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -days 1 \
  -keyout ca.key -out ca.crt -subj "/CN=cartorio" 2>/dev/null

for nome in frete site; do
  openssl req -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes \
    -keyout $nome.key -out $nome.csr -subj "/CN=$nome" 2>/dev/null
  openssl x509 -req -in $nome.csr -CA ca.crt -CAkey ca.key -days 1 \
    -extfile <(echo "subjectAltName=DNS:$nome") -out $nome.crt
done
```

```text saída
Certificate request self-signature ok
subject=CN=frete
Certificate request self-signature ok
subject=CN=site
```

Agora o servidor do frete, que **exige** documento de quem chega:

```js servidor.mjs
import https from "node:https";
import { readFileSync as ler } from "node:fs";

https.createServer({
  key: ler("frete.key"), cert: ler("frete.crt"), ca: ler("ca.crt"),
  requestCert: true,         // peça o documento
  rejectUnauthorized: false, // para podermos responder com uma frase
}, (pedido, resposta) => {
  const quem = pedido.socket.getPeerCertificate().subject?.CN;
  if (!pedido.client.authorized) return resposta.writeHead(403).end("sem documento, sem conversa\n");
  resposta.end(`olá, ${quem}. A conversa é ${pedido.socket.getProtocol()}\n`);
}).listen(8453, "127.0.0.1");
```

Sem documento, e depois com ele:

```bash
curl -s --cacert ca.crt --connect-to frete:443:127.0.0.1:8453 https://frete/
curl -s --cacert ca.crt --cert site.crt --key site.key --connect-to frete:443:127.0.0.1:8453 https://frete/
```

```text saída
sem documento, sem conversa
olá, site. A conversa é TLSv1.3
```

O servidor não recebeu senha nenhuma. Ele soube que era o `site` pelo documento, assinado por um cartório em que os dois confiam.

## O que o Istio tira das suas mãos

Você acabou de criar dois documentos com validade de um dia. Com oitenta serviços e três cópias de cada, seriam 240, trocados toda semana. O Istio:

1. Tem o próprio cartório, dentro do istiod.
2. Cria um documento para cada pod, com a identidade dele.
3. Troca cada um antes de vencer (a validade padrão é de 24 horas).
4. Faz o aperto de mãos nos proxies, sem o programa saber.

**O que o programa vê**

```fluxo
O site fala HTTP comum
O proxy do site cifra e mostra o documento do site
O proxy do frete confere, mostra o dele e abre
O frete recebe HTTP comum
```

> [!nao] Achar que mTLS dá permissão
>
> O documento prova **quem é**. Se o `site` pode ou não apagar um pedido é outra decisão, tomada pela [AuthorizationPolicy](/conceitos/authorizationpolicy).

> [!atencao] Os dois mostram o documento
>
> TLS cifra e prova quem é o servidor. mTLS prova os dois lados. O trabalhoso é emitir e trocar documentos sem parar, e essa é a parte que o Istio faz sozinho.
