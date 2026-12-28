> [!definicao]
>
> **HTTPS** é a conversa **cifrada** entre o navegador e o site. Para isso o site mostra um **certificado**: um documento, assinado por uma entidade confiável, que prova que ele é o dono daquele nome.

> [!analogia] O crachá com foto
>
> Um visitante diz que é técnico da companhia de luz. O **crachá** com foto, assinado pela empresa, prova isso. Crachá vencido ou de outro nome, e a porta não abre. O navegador faz essa conferência em toda visita.

```animacao
cracha-do-tecnico-digitalocean
```

## Quem cuida em cada serviço

| Onde está o site | Quem emite | Quem renova |
| --- | --- | --- |
| [App Platform](/conceitos/app-platform) | DigitalOcean, sozinha | DigitalOcean |
| [Balanceador](/conceitos/balanceadores-da-digitalocean) | DigitalOcean, se o domínio está no DNS dela | DigitalOcean |
| [CDN do Spaces](/conceitos/cdn-do-spaces) com domínio seu | DigitalOcean, na mesma condição | DigitalOcean |
| [Droplet](/conceitos/droplets) direto | Você, com Certbot ou Caddy | A ferramenta, se você configurar |
| [DOKS](/conceitos/trafego-no-doks) | cert-manager ou o balanceador | O mesmo |

O emissor gratuito é o **Let's Encrypt**. No balanceador, a renovação acontece a cada 60 dias.

## No balanceador

```hcl certificado.tf
resource "digitalocean_certificate" "loja" {
  name    = "quiosque-cert"
  type    = "lets_encrypt"
  domains = ["quiosque.example.com"]

  lifecycle {
    create_before_destroy = true
  }
}
```

Na regra de encaminhamento, use `certificate_name`, e não o identificador: na renovação automática o identificador muda, e o nome fica.

```bash
doctl compute certificate create --type lets_encrypt \
  --name quiosque-cert --dns-names quiosque.example.com
doctl compute certificate list
```

Já tem um certificado comprado? Use `--type custom` e envie os arquivos. Nesse caso a renovação é sua.

## Onde a cifra termina

| Modo | Como é | Use quando |
| --- | --- | --- |
| **Terminação** | O balanceador decifra e fala HTTP com o servidor, na VPC | O padrão |
| **Terminação e nova cifra** | Decifra, e cifra de novo até o servidor | A regra da empresa pede |
| **Passagem direta** (*passthrough*) | Só repassa; quem decifra é o servidor | O servidor precisa do certificado |

Na passagem direta, o balanceador não lê o pedido. Por isso ele não consegue acrescentar o `X-Forwarded-For`.

## No Droplet, sem balanceador

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d quiosque.example.com
sudo certbot renew --dry-run
```

O último comando ensaia a renovação sem trocar nada. O [Caddy](https://caddyserver.com/docs/automatic-https) faz tudo isso sem comando extra.

> [!sim] Vigie o vencimento
>
> Renovação automática também falha. O [Uptime](/conceitos/uptime-na-digitalocean) avisa por e-mail quando o certificado está perto de vencer.

> [!nao] Desligar a conferência no código
>
> Trocar “verificar certificado” por falso, para sumir com um erro, equivale a aceitar qualquer crachá. Corrija a causa: nome errado, cadeia incompleta ou relógio atrasado.

> [!atencao] O registro CAA que bloqueia
>
> Se o seu domínio tem um registro `CAA`, só os emissores listados podem criar certificado. Falta de `letsencrypt.org` nessa lista é um motivo comum de a emissão falhar.
