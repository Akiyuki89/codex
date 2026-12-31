> [!definicao]
>
> Uma página para consultar enquanto mexe no DNS ou no cadeado. Cada bloco leva ao artigo que explica.

## Os registros

| Tipo | Guarda | Exemplo |
| --- | --- | --- |
| `A` | Um IPv4 | `@` para `203.0.113.10` |
| `AAAA` | Um IPv6 | `@` para `2001:db8::10` |
| `CNAME` | Outro nome | `www` para `exemplo.com.br` |
| `MX` | Quem recebe e-mail, com prioridade | `10 mail.exemplo.com.br` |
| `TXT` | Texto: provas, SPF, DMARC | `v=spf1 include:... -all` |
| `CAA` | Quem pode emitir certificado | `0 issue "letsencrypt.org"` |
| `SRV` | Serviço, porta e prioridade | `10 5 5060 voz.exemplo.com.br` |
| `NS` | Entrega um subdomínio a outro DNS | `loja` para `ns1.outro.example` |

Se você usa `CAA`, inclua também as autoridades que a Cloudflare usa, ou o certificado da borda não renova. Veja [os registros](/conceitos/registros-mx-txt-srv-e-caa).

## Laranja ou cinza?

| Nome | Nuvem |
| --- | --- |
| Site e API em HTTP | Laranja |
| Nome usado pelo `MX` | **Cinza** |
| SSH, FTP, banco de dados | **Cinza**, ou [Tunnel](/conceitos/cloudflare-tunnel) |
| Prova de domínio e DKIM | **Cinza** |

## Os modos de SSL

| Modo | Até a origem | Use? |
| --- | --- | --- |
| Off | Aberto | Nunca |
| Flexible | **Aberto** | [Evite](/conceitos/evitar-o-modo-flexible) |
| Full | Protegido, sem conferir | Só de passagem |
| **Full (strict)** | Protegido e conferido | **Sim** |

## O mínimo bem feito

**Cinco cliques em SSL/TLS**

```fluxo
Modo Full (strict)
Always Use HTTPS ligado
Minimum TLS Version em 1.2
TLS 1.3 ligado
HSTS só depois de um mês sem susto
```

## E-mail que não cai no spam

| Nome | Tipo | Conteúdo |
| --- | --- | --- |
| `@` | TXT | `v=spf1 include:SERVICO -all`, **um só** por domínio |
| `chave._domainkey` | CNAME ou TXT | O que o serviço de e-mail mandar |
| `_dmarc` | TXT | `v=DMARC1; p=none; rua=mailto:...`, e depois `p=reject` |

Veja [SPF, DKIM e DMARC](/conceitos/spf-dkim-e-dmarc-na-cloudflare).

## Os comandos

```bash
dig +short exemplo.com.br A              # o endereço
dig +short exemplo.com.br NS             # quem responde pelo domínio
dig +short exemplo.com.br MX @1.1.1.1    # perguntando ao 1.1.1.1
dig +trace exemplo.com.br                # o caminho inteiro
dig +short exemplo.com.br DS             # tem DNSSEC?
whois exemplo.com.br                     # registrador e vencimento
```

Uma consulta de verdade, ao domínio da própria Cloudflare:

```text consulta real em dezembro de 2026
NS:
ns3.cloudflare.com.
ns4.cloudflare.com.
DS:
2371 13 2 32996839A6D808AFE3EB4A795A0E6A
```

E o certificado:

```bash
# validade, emissor e nomes do certificado que está no ar
openssl s_client -connect exemplo.com.br:443 -servername exemplo.com.br </dev/null 2>/dev/null \
  | openssl x509 -noout -issuer -dates -ext subjectAltName

# a origem, sem passar pela Cloudflare
curl -I --resolve exemplo.com.br:443:IP_DO_SERVIDOR https://exemplo.com.br
```

## Os sintomas

| O que aparece | Vá direto a |
| --- | --- |
| `NXDOMAIN` | Falta o registro |
| `SERVFAIL` | [DNSSEC](/conceitos/dnssec) antigo no registrador |
| Redirecionamentos demais | [Modo Flexible](/conceitos/loop-de-redirecionamento) |
| 525 | A origem não fala HTTPS |
| 526 | Certificado da origem vencido ou de outro nome |
| Cadeado falha em `api.loja.exemplo.com.br` | Dois níveis: precisa do [certificado avançado](/conceitos/certificados-avancados-na-cloudflare) |
| Só um colega não abre | TTL: espere ou limpe o DNS dele |

> [!nao] HSTS não tem volta rápida
>
> Quem visitou o site guarda a ordem por meses. Se o certificado falhar, **não há** botão de "continuar mesmo assim". Comece com um prazo curto.

> [!atencao] Antes de qualquer troca
>
> Exporte a zona. Um arquivo de texto de dois segundos salva uma tarde. Veja [importar e exportar](/conceitos/importar-e-exportar-dns).
