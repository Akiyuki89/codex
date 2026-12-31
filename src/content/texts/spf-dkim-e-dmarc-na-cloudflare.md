> [!definicao]
>
> **SPF**, **DKIM** e **DMARC** são três registros de DNS que provam que um e-mail com o seu domínio foi mesmo mandado por você.

> [!analogia] A festa com lista na porta
>
> **SPF** é a lista de convidados. **DKIM** é a pulseira que não dá para copiar. **DMARC** é a ordem ao segurança: "quem não tem nem um nem outro, não entra, e me avise no fim da noite".

```animacao
lista-na-porta-da-festa-cloudflare
```

## Os três registros

O artigo geral sobre [SPF, DKIM e DMARC](/conceitos/spf-dkim-e-dmarc) explica o mecanismo por dentro. Aqui, o que muda na Cloudflare.

| Tipo | Nome | Conteúdo de exemplo |
| --- | --- | --- |
| TXT | `@` | `v=spf1 include:_spf.google.com -all` |
| CNAME ou TXT | `chave1._domainkey` | O que o seu serviço de e-mail mandar |
| TXT | `_dmarc` | `v=DMARC1; p=none; rua=mailto:relatorios@exemplo.com.br` |

O `include` copia a lista de outro serviço. O `-all` no fim quer dizer "e mais ninguém".

Um exemplo real, do domínio da própria Cloudflare:

```bash
dig +short TXT cloudflare.com | grep spf1
```

```text saída
"v=spf1 ip4:199.15.212.0/22 ip4:173.245.48.0/20 include:_spf.google.com include:spf1.mcsv.net include:spf.mandrillapp.com include:mail.zendesk.com include:stspg-customer.com include:_spf.salesforce.com -all"
```

Cada `include` é um serviço autorizado a enviar em nome dela.

## Três armadilhas da Cloudflare

**1. A nuvem do DKIM.** Se o seu serviço pede um `CNAME` para o DKIM, deixe **cinza**. O painel até bloqueia o laranja em vários casos conhecidos, porque ele estraga a assinatura.

**2. O achatamento.** Com *CNAME flattening for all CNAME records* ligado, o serviço de e-mail pede o apelido e recebe outra coisa. Deixe o DKIM de fora. Veja [CNAME na raiz](/conceitos/cname-na-raiz-do-dominio).

**3. O nome repetido.** O painel completa o domínio sozinho. Digite `_dmarc`, e não `_dmarc.exemplo.com.br`.

## Só um SPF

Duas linhas de SPF no mesmo nome **anulam as duas**. Usa Google e um serviço de boletim? Junte:

```diff
- v=spf1 include:_spf.google.com -all
- v=spf1 include:boletim.example -all
+ v=spf1 include:_spf.google.com include:boletim.example -all
```

E há um limite de dez consultas: cada `include` gasta pelo menos uma.

## Aperte aos poucos

**DMARC em três semanas ou mais**

```fluxo
p=none: só observe e receba relatórios
Leia: quem envia por mim e está falhando?
Corrija o SPF e o DKIM de cada serviço esquecido
p=quarantine: o que falha vai para o spam
p=reject: o que falha é recusado
```

Pular direto para `reject` costuma barrar a nota fiscal que o sistema antigo mandava sozinho, e ninguém lembrava dele.

## Ler os relatórios sem sofrer

Os relatórios chegam em arquivos XML, feitos para máquina. A Cloudflare tem o **DMARC Management**, em **Email**, **DMARC Management**: ela acrescenta um endereço dela ao seu registro, recebe os arquivos e mostra uma tabela de quem envia em seu nome. Está em todos os planos, para domínios com o DNS nela. Os primeiros dados aparecem em até um dia.

## O domínio que não envia nada

Golpistas gostam de domínios parados. Diga "não" com todas as letras:

```text registros para um domínio sem e-mail
@              TXT  "v=spf1 -all"
*._domainkey   TXT  "v=DKIM1; p="
_dmarc         TXT  "v=DMARC1; p=reject;"
```

> [!sim] Mande um e-mail de teste para uma conta sua
>
> No Gmail, abra "Mostrar original". Devem aparecer três vezes a palavra PASS.

> [!nao] Copiar o SPF de um tutorial
>
> A lista de quem envia por você é só sua. Uma lista errada autoriza estranhos ou barra o seu próprio sistema.

> [!atencao] A Cloudflare também envia e recebe
>
> O [Email Service](/conceitos/email-service-da-cloudflare) encaminha o que chega em `contato@exemplo.com.br` para a sua caixa e envia mensagens de sistemas. Ao ligar, ele cria registros de DNS. Confira se o SPF continua sendo **um só**.
