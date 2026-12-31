> [!definicao]
>
> A **versão mínima do TLS** é a proteção mais antiga que a Cloudflare aceita na primeira viagem. Quem só sabe usar uma versão abaixo dela não entra.

> [!analogia] A altura mínima da montanha-russa
>
> A placa diz "**mínimo 1,20 m**". Baixa demais, e o brinquedo leva quem não está seguro. Alta demais, e meia fila vai embora, inclusive quem estaria seguro.

```animacao
altura-da-montanha-russa-cloudflare
```

## As quatro versões

| Versão | Ano | Situação |
| --- | --- | --- |
| **1.0** | 1999 | Abandonada pelos navegadores |
| **1.1** | 2006 | Abandonada também |
| **1.2** | 2008 | Segura e aceita em quase tudo |
| **1.3** | 2018 | Mais segura e mais rápida para conectar |

O nome antigo da tecnologia era **SSL**. O painel ainda usa essa sigla, e o que roda por baixo é TLS.

## Mudando

**SSL/TLS, Edge Certificates**

```fluxo
Ache Minimum TLS Version
Escolha TLS 1.2
Confira se TLS 1.3 está ligado, logo ao lado
```

São duas coisas diferentes: o **mínimo** barra os velhos, e o botão **TLS 1.3** permite o mais novo. O bom é ter os dois: mínimo 1.2, com 1.3 permitido.

## Vendo a porta fechar

Um servidor local que exige 1.3, imitando o que a borda faz:

```js servidor.js
import https from "node:https";
import { readFileSync } from "node:fs";

https.createServer(
  { key: readFileSync("k.pem"), cert: readFileSync("c.pem"), minVersion: "TLSv1.3" },
  (pedido, resposta) => resposta.end(`entrou com ${pedido.socket.getProtocol()}\n`),
).listen(4371, "127.0.0.1");
```

Um cliente moderno, e um que só sabe até a 1.2:

```bash
curl -k https://127.0.0.1:4371
curl -k --tls-max 1.2 https://127.0.0.1:4371
```

```text saída
entrou com TLSv1.3
curl: (35) TLS connect error: error:0A00042E:SSL routines::tlsv1 alert protocol version
```

O segundo nem recebe uma página de erro. A conversa morre antes de existir página. Para o visitante, o site "não funciona", sem explicação.

## Qual escolher

```ramos
Quem usa o meu site?
Público geral -> Mínimo 1.2
Loja que recebe cartão -> Mínimo 1.2, exigência das bandeiras
Painel interno, com navegadores novos -> Mínimo 1.3
API chamada por máquinas antigas -> 1.2, e avise os parceiros
Maquininha ou sensor de 2010 -> Um endereço separado, nunca o site todo
```

A documentação recomenda 1.2 para seguir a regra dos cartões (**PCI**), e aponta o 1.3 como a melhor segurança para quem pode.

## Antes de subir o número

Pense em quem ainda usa as versões velhas. O registro do seu servidor não mostra isso, porque quem fala TLS com o visitante é a Cloudflare. Nos registros dela, o campo `ClientSSLProtocol` traz a versão de cada pedido. O mais comum é achar um robô ou um sistema de parceiro, e não uma pessoa.

- [ ] Conferi a distribuição por versão
- [ ] Avisei quem chama a minha API
- [ ] Escolhi um horário calmo
- [ ] Sei voltar o número se alguém gritar

## Por endereço

Mudar só em um subdomínio, como `legado.exemplo.com.br`, exige o complemento [Advanced Certificate Manager](/conceitos/certificados-avancados-na-cloudflare). No plano comum, o número vale para o domínio todo.

> [!nao] Deixar em 1.0 "para não perder ninguém"
>
> Os navegadores já recusam 1.0 há anos. Quem sobra são robôs velhos. Você mantém a porta fraca aberta para quase nenhuma pessoa.

> [!atencao] Isto não muda a segunda viagem
>
> O menu vale do visitante até a Cloudflare. Entre ela e o seu servidor, quem define é a configuração do **servidor**. Confira os dois lados.
