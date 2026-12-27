> [!definicao]
>
> O **Certificate Manager** guarda e renova os certificados que fazem o site abrir com **HTTPS**. Ele entrega cada um ao balanceador certo.

> [!analogia] O passaporte com renovação automática
>
> Para emitir, você **prova quem é**. Depois, ele se renova sozinho, e ninguém perde o voo porque venceu. A condição é que a prova **continue no lugar**: apagou o registro, a renovação falha meses depois.

```animacao
passaporte-que-se-renova
```

## As duas provas

| | Por balanceador | Por **DNS** |
| --- | --- | --- |
| Como prova | O domínio já aponta para o balanceador | Um registro CNAME especial |
| Antes de mudar o DNS | Não funciona | **Funciona**: a mudança não tem queda |
| Curinga, `*.loja.example` | Não | **Sim** |

## Tudo em Terraform

```hcl certificado.tf
resource "google_certificate_manager_dns_authorization" "loja" {
  name   = "loja-example"
  domain = "loja.example"
}

# a prova: não apague depois que o certificado sair
resource "google_dns_record_set" "prova" {
  managed_zone = google_dns_managed_zone.publica.name
  name         = google_certificate_manager_dns_authorization.loja.dns_resource_record[0].name
  type         = google_certificate_manager_dns_authorization.loja.dns_resource_record[0].type
  ttl          = 300
  rrdatas      = [google_certificate_manager_dns_authorization.loja.dns_resource_record[0].data]
}

resource "google_certificate_manager_certificate" "loja" {
  name = "loja-example"

  managed {
    domains            = ["loja.example", "*.loja.example"]
    dns_authorizations = [google_certificate_manager_dns_authorization.loja.id]
  }
}

resource "google_certificate_manager_certificate_map" "loja" {
  name = "loja"
}

resource "google_certificate_manager_certificate_map_entry" "raiz" {
  for_each = {
    raiz    = "loja.example"
    curinga = "*.loja.example"
  }

  name         = "loja-${each.key}"
  map          = google_certificate_manager_certificate_map.loja.name
  hostname     = each.value
  certificates = [google_certificate_manager_certificate.loja.id]
}
```

O mapa entra no `certificate_map` do proxy HTTPS do [balanceador global](/conceitos/application-load-balancer-do-gcp). Os balanceadores **regionais** não usam mapa: recebem o certificado direto, criado com a região em `location`.

## Preso em PROVISIONING

```bash
gcloud certificate-manager certificates describe loja-example

dig +short _acme-challenge.loja.example CNAME
dig +short loja.example CAA
```

1. O CNAME da prova responde? O nome precisa bater com o da autorização.
2. Existe um registro **CAA**? Ele diz quem pode emitir. Falta incluir `pki.goog`.
3. A zona é a **oficial**? Confira se os servidores de nome no registrador apontam para o Cloud DNS.
4. Esperou? Com o DNS certo, costuma levar minutos. Com cache antigo, algumas horas.

> [!atencao] O curinga cobre um nível só
>
> `*.loja.example` vale para `api.loja.example`, e não para `v2.api.loja.example`. Também não vale para `loja.example` puro: inclua os dois.

> [!dominio]
>
> Um certificado que você trouxe de fora **não** se renova. Ele é o que cai em um domingo. Se precisar mesmo usar um, guarde o vencimento em um alerta: uma [verificação de disponibilidade](/conceitos/cloud-monitoring) do Cloud Monitoring avisa quando faltam poucos dias.
