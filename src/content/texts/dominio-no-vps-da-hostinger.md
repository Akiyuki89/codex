> [!definicao]
>
> O VPS tem um número fixo. O **registro A** do DNS diz: "este nome mora neste número".

> [!analogia] A agenda do telefone
>
> Ninguém decora o número da pizzaria. A agenda liga **nome** a **número**. Se a pizzaria mudar, você corrige a agenda, e todos continuam ligando pelo nome.

```animacao
agenda-do-telefone-vps
```

## Domínio comprado na Hostinger

1. No painel, abra **Domains**, o seu domínio e **DNS / Nameservers**.
2. Apague registros `A`, `AAAA` ou `CNAME` com os nomes `@` e `www`.
3. Crie:

| Tipo | Nome | Aponta para |
| --- | --- | --- |
| `A` | `@` | `203.0.113.10` |
| `A` | `www` | `203.0.113.10` |
| `A` | `api` | `203.0.113.10` |

O campo de valor tem um ícone de servidor que preenche o número do seu VPS.

## Domínio de outro lugar

Crie os **mesmos** registros no painel de onde comprou, como o Registro.br ou a Cloudflare. Não precisa transferir nada.

## Todos no mesmo número?

Sim. O nome chega junto com o pedido, e o Nginx decide para onde mandar:

**Um número, três nomes**

```fluxo
exemplo.com e api.exemplo.com levam a 203.0.113.10
O Nginx lê o nome no pedido
exemplo.com: entrega o site
api.exemplo.com: repassa ao Node
```

## Conferir

```bash
dig +short exemplo.com
dig +short api.exemplo.com
```

Os dois devem mostrar o IP do VPS. Pode levar de minutos a 24 horas.

> [!sim] Diminua o TTL antes de mudar de servidor
>
> Com 300 segundos, o mundo descobre o número novo em cinco minutos.

> [!nao] Deixar um `AAAA` antigo
>
> Quem tem IPv6 vai para o servidor velho. É o defeito que "só acontece com alguns".

> [!atencao] Nuvem laranja da Cloudflare
>
> Com o proxy ligado, o `dig` mostra números dela. Para emitir o certificado pela primeira vez, deixe em "somente DNS".
