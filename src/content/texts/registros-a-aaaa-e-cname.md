> [!definicao]
>
> Um **registro** é uma linha da agenda do domínio. **A** liga um nome a um endereço IPv4, **AAAA** a um IPv6, e **CNAME** liga um nome a **outro nome**.

> [!analogia] Os contatos do celular
>
> "Mãe" tem um número: é o registro **A**. O mesmo contato pode ter um segundo número, no formato novo: **AAAA**. E "Mamis" é só um apelido que abre o contato "Mãe": é o **CNAME**. Se ela trocar de número, o apelido continua certo.

```animacao
apelido-da-mae-cloudflare
```

## Um exemplo de lista

| Tipo | Nome | Conteúdo | Nuvem |
| --- | --- | --- | --- |
| A | `@` | `192.0.2.10` | Laranja |
| AAAA | `@` | `2001:db8::10` | Laranja |
| CNAME | `www` | `exemplo.com.br` | Laranja |
| CNAME | `loja` | `minha-loja.plataforma.example` | Cinza |

O `@` quer dizer "o próprio domínio", sem nada na frente. Os endereços são reservados para exemplos.

Lendo em voz alta: "`exemplo.com.br` mora no 192.0.2.10. O `www` é apelido dele. A `loja` mora onde a plataforma disser".

## IPv4 e IPv6

O **IPv4** é o endereço antigo, com quatro números: `192.0.2.10`. Os endereços novos acabaram há anos. O **IPv6** é o substituto, muito maior: `2001:db8::10`.

Veja os dois tipos em um domínio real:

```bash
dig +short cloudflare.com A
dig +short cloudflare.com AAAA
```

```text saída
104.16.132.229
104.16.133.229
2606:4700::6810:84e5
2606:4700::6810:85e5
```

Seu servidor só tem IPv4? Com a nuvem laranja, a Cloudflare atende o visitante em IPv6 e fala com você em IPv4. Você não precisa criar o `AAAA`.

## A ou CNAME?

```ramos
O que eu recebi do serviço?
Um número, como 192.0.2.10 -> Registro A
Um endereço cheio de dois-pontos e letras -> Registro AAAA
Um nome, como app.plataforma.example -> CNAME
Meu site está em Workers -> Nenhum. Use o domínio próprio do Worker
```

Prefira o CNAME quando o serviço der um nome. Se ele mudar de servidor, o número novo vem junto, sem você fazer nada.

## Criando no painel

**DNS, Records**

```fluxo
Selecione Add record
Escolha o tipo
Em Name, digite só o começo: loja, e não loja.exemplo.com.br
Preencha o endereço ou o nome de destino
Escolha a nuvem e salve
```

Criar um **subdomínio** é isto: uma linha com um nome novo. Não custa nada, e não precisa registrar em outro lugar.

## A regra do CNAME

Um apelido não pode ter vida própria. Se `loja` é um `CNAME`, o painel não aceita também um `A` em `loja`, porque a resposta ficaria contraditória.

Já dois registros `A` com o mesmo nome podem: os visitantes são divididos entre os dois endereços. É uma divisão simples, que **não percebe** se um servidor caiu. Para isso existe o [balanceamento de carga](/conceitos/balanceamento-de-carga-na-cloudflare).

> [!sim] Use os comentários
>
> Cada registro aceita um comentário, de até 100 letras no plano Free. "Loja, contrato com a plataforma X, falar com a Ana" vale ouro em dois anos.

> [!nao] Colocar `https://` ou uma pasta no conteúdo
>
> DNS só conhece nomes e números. `exemplo.com.br/blog` não cabe em um registro. Para isso, use um [redirecionamento](/conceitos/redirecionamentos-na-cloudflare).

> [!atencao] Um nome por andar
>
> O certificado grátis cobre `exemplo.com.br` e `loja.exemplo.com.br`, com um nível. `api.loja.exemplo.com.br` tem dois, e dá erro de cadeado. Prefira `api-loja.exemplo.com.br`, ou veja [certificados avançados](/conceitos/certificados-avancados-na-cloudflare).
