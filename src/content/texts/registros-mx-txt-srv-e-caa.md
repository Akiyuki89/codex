> [!definicao]
>
> **MX**, **TXT**, **SRV** e **CAA** são registros de DNS que dão informações a outros programas, em vez de levar o navegador a um site.

> [!analogia] A portaria e seus avisos
>
> Na parede da portaria há quatro placas. "**Cartas**: entregar no bloco B" (MX). Um **mural de bilhetes** (TXT). "Encanador: ramal **5060**" (SRV). E "só o **chaveiro Silva** pode copiar chaves deste prédio" (CAA).

```animacao
placas-da-portaria-cloudflare
```

## MX: para onde vai o e-mail

```bash
dig +short MX cloudflare.com
```

```text saída
5 mxa-canary.global.inbound.cf-emailsecurity.net.
5 mxb-canary.global.inbound.cf-emailsecurity.net.
10 mxa.global.inbound.cf-emailsecurity.net.
10 mxb.global.inbound.cf-emailsecurity.net.
```

O número na frente é a **prioridade**: tenta primeiro o **menor**. Se ninguém responde ali, vai para o próximo.

Duas regras do MX:

- O conteúdo é um **nome**, e nunca um número IP.
- Esse nome precisa estar na nuvem **cinza**. A Cloudflare laranja atende sites, e e-mail usa outras portas.

## TXT: o mural

Um texto qualquer que outros programas leem. Os usos mais comuns:

| Bilhete | Para quê |
| --- | --- |
| `google-site-verification=…` | Provar que o domínio é seu |
| `v=spf1 …` | Dizer quem pode mandar e-mail em seu nome |
| `v=DMARC1; …` | Dizer o que fazer com e-mail falso |

Os dois últimos têm um [artigo próprio](/conceitos/spf-dkim-e-dmarc-na-cloudflare). Veja um deles, real:

```bash
dig +short TXT _dmarc.cloudflare.com
```

```text saída, só o começo
"v=DMARC1; p=reject; sp=reject
```

O nome começa com sublinhado, `_dmarc`. É um costume para não confundir com um site.

## SRV: serviço com porta

Um `A` diz o endereço, e não diz a porta. O SRV diz os dois. Telefonia pela internet, Minecraft e alguns programas de mensagem usam.

```text exemplo
_minecraft._tcp.jogo.exemplo.com.br.  SRV  0 5 25565 servidor.exemplo.com.br.
```

Lendo: prioridade `0`, peso `5`, porta `25565`, no computador `servidor.exemplo.com.br`. Assim o jogador digita só `jogo.exemplo.com.br`.

## CAA: quem pode copiar a chave

O [certificado](/conceitos/certificados-tls) é o que dá o cadeado. Existem várias empresas que emitem. O CAA lista quais podem emitir **para o seu domínio**; as outras devem recusar.

```bash
dig +short CAA cloudflare.com
```

```text saída, parte dela
0 issue "digicert.com; cansignhttpexchanges=yes"
0 issue "letsencrypt.org"
0 issue "ssl.com"
```

Sem nenhum CAA, qualquer emissora pode. Para a maioria dos sites, isso basta. Se você criar registros CAA e usar o cadeado da Cloudflare, ela **acrescenta sozinha** as emissoras que usa, para o certificado continuar saindo.

## Outros que você verá

| Tipo | Uma frase |
| --- | --- |
| `NS` | Entrega um subdomínio a outro provedor de DNS |
| `PTR` | O caminho contrário: do número para o nome |
| `HTTPS` | Avisa o navegador que o site fala HTTP/3. Na nuvem laranja, a Cloudflare cria sozinha |
| `DS` | Parte do [DNSSEC](/conceitos/dnssec) |

> [!nao] Apagar um TXT "porque ninguém sabe o que é"
>
> Pode ser a prova de posse de um serviço em uso. Escreva um comentário ao criar, e pergunte ao time antes de apagar.

> [!atencao] Texto longo é cortado em pedaços
>
> Um trecho de TXT tem até 255 letras. Uma chave DKIM passa disso e aparece dividida em várias partes entre aspas. Na leitura, elas são coladas. No painel, cole o texto inteiro e deixe a divisão com a Cloudflare.
