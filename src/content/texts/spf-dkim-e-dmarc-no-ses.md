> [!definicao]
>
> Qualquer pessoa pode escrever `pedidos@quitandadajandira.com.br` no campo remetente. Três registros no DNS permitem conferir se é verdade. O **SPF** diz quais servidores podem enviar. O **DKIM** assina a mensagem. O **DMARC** junta os dois e diz o que fazer com a falsa. O artigo [SPF, DKIM e DMARC](/conceitos/spf-dkim-e-dmarc) explica a ideia; aqui está como fica no SES.

> [!analogia] A caixa de bombons lacrada
>
> Chega uma caixa com o nome da Jandira. O porteiro confere a **lista de entregadores** autorizados: é o SPF. Depois olha o **lacre de cera** com o carimbo dela, que quebra se alguém abrir: é o DKIM. E há um **bilhete na portaria**: "sem um dos dois em meu nome, não entregue". É o DMARC.

```animacao
lacre-de-cera-aws
```

## Os registros, um por um

Para enviar por São Paulo, o DNS do domínio ganha isto:

- **DKIM**: três registros CNAME, `<código>._domainkey`, apontando para `<código>.dkim.amazonses.com`.
- **Domínio de retorno**: em `envio.quitandadajandira.com.br`, um MX e um TXT com o SPF.
- **DMARC**: um TXT em `_dmarc`.

Os três códigos do DKIM saem do SES quando você cadastra o domínio. A chave secreta fica com a AWS, que a troca de tempos em tempos sem você mexer no DNS. Por isso são CNAME (um apelido que aponta para outro nome) e não a chave em si. Esse modo se chama **Easy DKIM**.

O final `dkim.amazonses.com` vale para São Paulo, mas outras regiões usam nomes próprios. A resposta do SES traz o certo no campo `SigningHostedZone`.

## Tudo em Terraform

Três códigos copiados à mão para o DNS são três chances de erro. Deixe a ferramenta ligar as pontas:

```hcl email.tf
terraform {
  required_providers {
    aws = { source = "hashicorp/aws" }
  }
}
variable "zona" { type = string }
locals {
  dominio = "quitandadajandira.com.br"
  retorno = "envio.quitandadajandira.com.br"
}
resource "aws_sesv2_email_identity" "loja" {
  email_identity = local.dominio
}
resource "aws_route53_record" "dkim" {
  count   = 3
  zone_id = var.zona
  name    = "${aws_sesv2_email_identity.loja.dkim_signing_attributes[0].tokens[count.index]}._domainkey.${local.dominio}"
  type    = "CNAME"
  ttl     = 1800
  records = ["${aws_sesv2_email_identity.loja.dkim_signing_attributes[0].tokens[count.index]}.dkim.amazonses.com"]
}
resource "aws_sesv2_email_identity_mail_from_attributes" "loja" {
  email_identity   = aws_sesv2_email_identity.loja.email_identity
  mail_from_domain = local.retorno
}
resource "aws_route53_record" "retorno_mx" {
  zone_id = var.zona
  name    = local.retorno
  type    = "MX"
  ttl     = 1800
  records = ["10 feedback-smtp.sa-east-1.amazonses.com"]
}
resource "aws_route53_record" "retorno_spf" {
  zone_id = var.zona
  name    = local.retorno
  type    = "TXT"
  ttl     = 1800
  records = ["v=spf1 include:amazonses.com ~all"]
}
resource "aws_route53_record" "dmarc" {
  zone_id = var.zona
  name    = "_dmarc.${local.dominio}"
  type    = "TXT"
  ttl     = 1800
  records = ["v=DMARC1; p=none; rua=mailto:dmarc@quitandadajandira.com.br"]
}
```

```bash
terraform init -input=false >/dev/null && terraform validate
```

```text saída
Success! The configuration is valid.
```

O Terraform conferiu a escrita, e mais nada: aqui não há domínio de verdade para publicar. Na AWS, a identidade fica *pending* até o SES enxergar os registros. Enquanto isso, ele não assina com a sua chave.

## Por que um domínio de retorno

Todo e-mail tem dois remetentes. Um é o que a pessoa lê. O outro, escondido, é para onde a devolução volta: o **MAIL FROM**. O SPF olha só para o escondido.

Sem configurar nada, o SES usa um endereço dele mesmo, abaixo de `amazonses.com`. O SPF passa, mas em nome da Amazon. Para o DMARC isso não conta, porque o nome é outro. Usar `envio.quitandadajandira.com.br` resolve. Escolha um subdomínio que não envie nem receba mais nada.

## A conta que o Gmail faz

O DMARC aceita a mensagem quando **um** dos dois passa **e** está no nome do domínio que a pessoa lê. Isso se chama *alinhamento*:

```py dmarc.py
def base(dominio):
    # simplificado: no Brasil, a base de x.loja.com.br tem 3 partes
    return ".".join(dominio.split(".")[-3:])

def dmarc(de, spf_ok, retorno, dkim_ok, assinou):
    spf = spf_ok and base(retorno) == base(de)
    dkim = dkim_ok and base(assinou) == base(de)
    return "aceita" if spf or dkim else "reprova"

loja = "quitandadajandira.com.br"
casos = [
    ("SES sem nenhum ajuste", True, "sa-east-1.amazonses.com", True, "amazonses.com"),
    ("com Easy DKIM", True, "sa-east-1.amazonses.com", True, loja),
    ("com domínio de retorno", True, "envio." + loja, False, ""),
    ("encaminhado por um amigo", False, "envio." + loja, True, loja),
    ("golpista", True, "servidor.golpe.net.br", False, ""),
]
for nome, *dados in casos:
    print(f"{nome:<26} {dmarc(loja, *dados)}")
```

O resultado:

```text saída
SES sem nenhum ajuste      reprova
com Easy DKIM              aceita
com domínio de retorno     aceita
encaminhado por um amigo   aceita
golpista                   reprova
```

Veja a quarta linha. Quando alguém encaminha a mensagem, ela sai de outro servidor, e o **SPF quebra**. A assinatura viaja dentro do e-mail e continua valendo. É por isso que o DKIM é o mais importante dos três.

## O lacre, por dentro

O DKIM assina o texto e alguns campos com uma chave secreta. Quem recebe confere com a chave pública do DNS. Um ensaio com a mesma matemática, sem as regras finas do padrão:

```py lacre.py
from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import padding, rsa

secreta = rsa.generate_private_key(public_exponent=65537, key_size=2048)
publica = secreta.public_key()  # esta é a que mora no DNS

def confere(texto, lacre):
    try:
        publica.verify(lacre, texto.encode(), padding.PKCS1v15(), hashes.SHA256())
        return "lacre inteiro"
    except InvalidSignature:
        return "lacre quebrado"

carta = "From: pedidos@quitandadajandira.com.br\nPix da cesta: chave 11"
lacre = secreta.sign(carta.encode(), padding.PKCS1v15(), hashes.SHA256())
print("original:          ", confere(carta, lacre))
print("trocaram a chave:  ", confere(carta.replace("chave 11", "chave 99"), lacre))
```

O resultado:

```text saída
original:           lacre inteiro
trocaram a chave:   lacre quebrado
```

Mudou um número da chave Pix, o lacre quebrou.

## Aperte o DMARC aos poucos

**Do olhar ao recusar**

```fluxo
p=none | ninguém é barrado; os relatórios chegam no endereço do rua
Ler por algumas semanas | aparece quem envia em seu nome: loja, contador, sistema de notas
Acertar cada um | todos com DKIM no seu domínio
p=quarantine | o que reprovar vai para o spam
p=reject | o que reprovar não entra
```

Pular direto para `reject` derruba o e-mail da contabilidade que ninguém lembrava que existia.

## Confira no destino

Mande para uma conta sua do Gmail, abra a mensagem e escolha **Mostrar original**. As três linhas (SPF, DKIM e DMARC) precisam dizer `PASS`. No DKIM, olhe também o domínio: tem que ser o seu.

> [!nao] Passar não garante a caixa de entrada
>
> Autenticado não quer dizer desejado. Os três registros provam **quem** mandou. Se as pessoas marcam como spam, a caixa de entrada fecha do mesmo jeito. Veja [Tratar devoluções e reclamações no SES](/conceitos/tratar-devolucoes-e-reclamacoes-no-ses).

> [!atencao] Um domínio só pode ter um SPF
>
> Se já existe um TXT começando com `v=spf1` naquele nome, **some** ao que está lá. Dois registros SPF no mesmo nome são erro pela regra do padrão, e o resultado é falha para todo mundo. O subdomínio de retorno evita essa briga: nele, o SES mora sozinho.
