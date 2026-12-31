> [!definicao]
>
> **mTLS** (TLS mútuo) é uma conexão em que **os dois lados** mostram certificado. Na Cloudflare, você emite certificados para os seus clientes e barra na borda quem chega sem um.

> [!analogia] A doca de entregas
>
> Na porta da frente do mercado entra qualquer pessoa. Na **doca**, o motorista mostra o crachá da transportadora, e o portão só abre se ele estiver na lista. O freguês nunca passa por ali.

```animacao
doca-de-entregas-cloudflare
```

## Quando usar

```ramos
Quem vai acessar?
Pessoas, pelo navegador -> Não use. Login comum ou Access
O sistema de um parceiro -> Sim
Os caixas das minhas lojas -> Sim
Aparelhos que eu mesmo configuro -> Sim
Aplicativo de celular baixado por todos -> Não. O certificado é extraído do app
```

Certificado precisa ser **instalado** em cada máquina. Com o público, isso não acontece. Para pessoas de uma empresa, o [Access](/conceitos/cloudflare-access) resolve com o login que elas já têm.

O mecanismo está explicado no artigo [mTLS](/conceitos/mtls). Aqui, a parte da Cloudflare.

## As duas metades

Ligar o recurso faz a Cloudflare **pedir e conferir** o certificado. Quem não tem **continua entrando**, até existir uma regra que barre. Muita gente para na primeira metade e acha que está protegida.

**Do zero ao portão fechado**

```fluxo
SSL/TLS, Client Certificates, Add Certificate
Copie o certificado e a chave para a máquina do parceiro
Em Hosts, acrescente o endereço, como api.exemplo.com.br
Teste com o certificado: deve funcionar
Crie a regra que bloqueia quem não tem
Teste sem o certificado: deve falhar
```

A regra, em **Security**, nas [regras próprias](/conceitos/regras-proprias-do-waf):

```text expressão, com a ação Block
http.host eq "api.exemplo.com.br" and not cf.tls_client_auth.cert_verified
```

Em português: "o endereço é o da API **e** o certificado não foi conferido".

## O teste, em miniatura

Um servidor local que exige certificado, com uma autoridade inventada:

```js porteiro.js
import https from "node:https";
import { readFileSync as ler } from "node:fs";

https.createServer({
  key: ler("localhost.key"), cert: ler("localhost.pem"),
  ca: ler("ca.pem"),
  requestCert: true,          // peça o certificado
  rejectUnauthorized: false,  // não derrube: eu decido abaixo
}, (pedido, resposta) => {
  const cracha = pedido.socket.getPeerCertificate();
  if (!pedido.socket.authorized) {
    resposta.statusCode = 403;
    return resposta.end("403: sem crachá válido\n");
  }
  resposta.end(`bem-vindo, ${cracha.subject.CN}\n`);
}).listen(4431, "127.0.0.1");
```

```bash
curl --cacert ca.pem https://localhost:4431
curl --cacert ca.pem --cert parceiro.pem --key parceiro.key https://localhost:4431
```

```text saída
403: sem crachá válido
bem-vindo, parceiro
```

`requestCert` é a primeira metade. O `if` é a segunda, o papel da regra.

## Limites

| | Free, Pro e Business | Enterprise |
| --- | --- | --- |
| Certificados ativos por zona | 100 | 100.000, com API Shield |
| Usar a sua própria autoridade | Não | Sim |

Um certificado **revogado** libera a vaga. Números de dezembro de 2026.

## Quando um parceiro sai

Revogue o certificado dele em **Client Certificates**. É a vantagem sobre uma senha dividida: você tira **um**, e os outros nem percebem. Por isso, um certificado por parceiro, com nome claro.

> [!sim] Passe o nome adiante
>
> Uma regra pode mandar ao seu servidor uma etiqueta com o nome que está no certificado. O programa sabe então qual parceiro está falando.

> [!nao] Mandar a chave privada por e-mail
>
> O melhor é o parceiro gerar a chave na máquina dele e enviar só o **pedido** (CSR). A chave nunca viaja.

> [!atencao] Vale para a conta inteira
>
> A conferência usa uma autoridade única por conta. Um certificado criado para `api.loja.com.br` também passa em `api.outra.com.br`, se as duas exigirem mTLS. Diferencie na regra, pelo nome ou pela impressão digital do certificado.
