> [!definicao]
>
> O **TLS** é a camada que protege uma conversa na rede. Ele garante três coisas: **identidade** (é mesmo este site), **sigilo** (ninguém no caminho lê) e **integridade** (ninguém altera sem ser notado). **HTTPS** é o [HTTP](/conceitos/http) dentro do TLS.

> [!analogia] A sala à prova de som
>
> Você vai tratar de um assunto delicado com o gerente do banco. Primeiro, olha o **crachá** dele. Depois, os dois entram em uma **sala à prova de som** e fecham a porta. Quem está no corredor vê que vocês entraram e quanto tempo ficaram, mas não ouve nada. A ordem importa: fechar a porta **antes** de olhar o crachá é contar tudo, com muita privacidade, a um desconhecido.

```animacao
sala-a-prova-de-som-cy
```

## O aperto de mão

Antes do primeiro byte de HTTP, os dois lados combinam tudo:

**TLS 1.3, em uma ida e volta**

```fluxo
Cliente: olá, sei falar assim, e esta é a minha metade do segredo
Servidor: combinado, esta é a minha metade
Servidor: aqui está o meu certificado, e a prova de que ele é meu
Cliente: conferi, podemos conversar
```

Com as duas metades, cada lado calcula a **mesma chave**, que nunca passou pelo cabo. Ela vale só para esta conversa. Se alguém gravar o tráfego hoje e roubar a chave do servidor daqui a um ano, não abre a gravação. O nome disso é ***forward secrecy***.

## Ver com os próprios olhos

```bash
openssl s_client -connect portal.escola.example:443 -servername portal.escola.example -brief </dev/null
```

```text
CONNECTION ESTABLISHED
Protocol version: TLSv1.3
Ciphersuite: TLS_AES_256_GCM_SHA384
Peer certificate: CN=portal.escola.example
Hash used: SHA256
Signature type: ecdsa_secp256r1_sha256
Verification: OK
Negotiated TLS1.3 group: X25519MLKEM768
```

| Linha | O que conferir |
| --- | --- |
| `Protocol version` | 1.3, ou 1.2 com clientes antigos |
| `Peer certificate` | O nome do site |
| `Verification: OK` | O [certificado](/conceitos/certificados-tls) foi aceito |
| `Negotiated TLS1.3 group` | Como combinaram a chave |

O `X25519MLKEM768` junta o método atual com um pensado para resistir a **computadores quânticos**. Ele apareceu sem configurarmos nada: o OpenSSL 3.5, dos dois lados, já prefere esse grupo.

## Configurar o servidor

```text nginx.conf
ssl_protocols TLSv1.2 TLSv1.3;

server {
  listen 80;
  server_name portal.escola.example;
  return 301 https://portal.escola.example$request_uri;
}
```

As versões 1.0 e 1.1 têm fraquezas conhecidas e foram aposentadas em 2021, pela [RFC 8996](https://www.rfc-editor.org/rfc/rfc8996). Pedimos a 1.1 ao portal, e ele recusou:

```bash
openssl s_client -connect portal.escola.example:443 -servername portal.escola.example \
  -tls1_1 -cipher 'DEFAULT@SECLEVEL=0' -brief </dev/null
```

```text
SSL routines:ssl3_read_bytes:tlsv1 alert protocol version: … SSL alert number 70
```

O trecho `SECLEVEL=0` é só para o teste. Sem ele, o próprio OpenSSL se nega a **tentar** a 1.1, e você não descobriria a opinião do servidor.

## A falha: o primeiro passo sem proteção

**Modelo mental.** Você digita `portal.escola.example`, sem `https`. Se o primeiro pedido sair por HTTP, ele vai aberto. Quem controla o Wi-Fi do café pode responder no lugar do site, antes do redirecionamento, e manter você sem TLS.

**Impacto.** Tudo o que for digitado ali é lido e pode ser alterado.

**Como aparece.** Login chegando por HTTP no log do servidor. No navegador, o aviso “Não seguro”.

**Como corrigir.** Três camadas:

- [ ] A porta 80 só redireciona, e não mostra conteúdo
- [ ] O cabeçalho [HSTS](/conceitos/cabecalhos-de-seguranca) manda o navegador nunca mais tentar HTTP
- [ ] Os cookies têm `Secure`

Vimos o HSTS agir. Depois da primeira visita, abrimos o endereço com `http://`. O Chromium trocou sozinho para HTTPS, com um `307` interno, e o servidor nem viu um pedido sem proteção.

## Dentro da página também

Uma página HTTPS que carrega um arquivo por `http://` tem **conteúdo misto**. Os navegadores bloqueiam scripts assim, porque quem alterasse aquele arquivo controlaria a página inteira. Troque os endereços para `https://`.

> [!nao] Achar que o cadeado aprova o site
>
> Ele diz que a conversa é privada e que o domínio é aquele. Um site falso, com domínio próprio, tem cadeado também. Leia o **domínio**.

> [!atencao] Depois do proxy, a estrada continua
>
> Muitas vezes o TLS termina no [proxy reverso](/conceitos/proxy-proxy-reverso-e-waf), e o trecho até a aplicação segue aberto. Na mesma máquina, em `127.0.0.1`, tudo bem. Entre servidores, cifre esse trecho também: a rede interna não é um lugar de confiança.
