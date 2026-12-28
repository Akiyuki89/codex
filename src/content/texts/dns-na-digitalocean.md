> [!definicao]
>
> O **DNS** é o sistema que troca um **nome** (`quiosque.example.com`) por um **endereço** (`203.0.113.10`). Na DigitalOcean, você cadastra o seu domínio e escreve os **registros**, que são as linhas dessa agenda.

> [!analogia] A agenda de contatos
>
> Você liga para “Mãe”, não para o número. Quem guarda o número é a **agenda**. Se ela trocar de telefone, você corrige a linha, e continua tocando em “Mãe”. O DNS é a agenda que o mundo inteiro consulta.

```animacao
agenda-de-contatos-digitalocean
```

## Quem faz o quê

| Papel | Quem é |
| --- | --- |
| **Registrador** | A loja onde você compra o nome, como o Registro.br |
| **Servidor de nomes** (*nameserver*) | Quem responde pelo nome. Pode ser a DigitalOcean |
| **Registro** | Cada linha: este nome vai para aquele lugar |

A DigitalOcean **não vende domínio**. O caminho é comprar no registrador e, no site dele, trocar os servidores de nomes por estes:

```text servidores de nomes
ns1.digitalocean.com
ns2.digitalocean.com
ns3.digitalocean.com
```

## Os registros mais usados

| Tipo | Diz | Exemplo |
| --- | --- | --- |
| `A` | Nome para IPv4 | `quiosque` para `203.0.113.10` |
| `AAAA` | Nome para IPv6 | `quiosque` para `2001:db8::10` |
| `CNAME` | Nome para outro nome | `www` para `example.com.` |
| `MX` | Quem recebe o e-mail | O servidor do seu provedor |
| `TXT` | Uma anotação | Provar que o domínio é seu |
| `CAA` | Quem pode emitir certificado | `letsencrypt.org` |

## Criar

```hcl dns.tf
resource "digitalocean_domain" "principal" {
  name = "example.com"
}

resource "digitalocean_record" "quiosque" {
  domain = digitalocean_domain.principal.id
  type   = "A"
  name   = "quiosque"
  value  = "203.0.113.10"
  ttl    = 300
}
```

```bash
doctl compute domain create example.com
doctl compute domain records create example.com \
  --record-type A --record-name quiosque --record-data 203.0.113.10 --record-ttl 300
doctl compute domain records list example.com
```

O nome `@` representa o próprio domínio, sem nada na frente.

## O TTL e a espera

Cada resposta vem com um prazo de validade, o **TTL**, em segundos. Até ele vencer, os computadores usam a resposta guardada. O mínimo aqui é 30.

**Trocar de servidor sem susto**

```fluxo
Um dia antes: baixe o TTL para 60
Espere o TTL antigo vencer
Troque o endereço no registro
Confira com o comando dig, de duas redes diferentes
Deixe o servidor velho ligado mais um pouco
Suba o TTL de volta
```

```bash
dig +short quiosque.example.com
dig +short NS example.com
```

> [!sim] Vantagem de deixar o DNS aqui
>
> A DigitalOcean consegue emitir e renovar [certificados](/conceitos/certificados-na-digitalocean) sozinha para o balanceador e para a CDN, e o App Platform cria o registro para você.

> [!nao] Trocar os servidores de nomes e esquecer o e-mail
>
> Ao mudar os servidores de nomes, valem só os registros da agenda nova. Se os `MX` e `TXT` do e-mail não foram copiados antes, as mensagens param de chegar.

> [!atencao] Domínio apontando para o nada
>
> Você destrói o Droplet e esquece o registro. O endereço volta para a fila e pode ir para outro cliente, que passa a responder pelo seu nome. Apague o registro junto com o servidor.
