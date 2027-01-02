> [!definicao]
>
> **[Zero trust](/conceitos/zero-trust)** é parar de confiar em alguém só porque está "dentro da rede". Cada pedido prova quem é. O **AWS Verified Access** aplica isso a sistemas internos: ele fica na frente, confere **identidade** e **aparelho** a cada pedido, e só então encaminha. Sem VPN.

> [!analogia] O museu com guia em cada sala
>
> No museu antigo, quem passava pela bilheteria andava por **todas** as salas. Agora há um guia em **cada porta**: ele olha o seu crachá e o que você leva na mão, e decide por **aquela** sala. Entrar na das moedas não abre a dos quadros. E, se você pegou uma caneta no caminho, a próxima porta já sabe.

```animacao
guia-em-cada-sala-aws
```

## O problema da VPN

Com a VPN ligada, o notebook está **dentro**. Se ele tiver um vírus, o vírus também está. A VPN responde "quem é você?" uma vez, na entrada, e depois deixa a rede aberta.

| | [Client VPN](/conceitos/aws-client-vpn) | Verified Access |
| --- | --- | --- |
| Dá acesso a | Uma **rede** | Um **sistema** |
| Confere | Ao conectar | A cada pedido |
| Olha o aparelho | Pouco | Sim, com parceiro |
| Programa no notebook | Sim | Não para sites; sim para TCP |
| Bom para | Quem precisa da rede toda | Painéis e sistemas internos |

## As peças

```arvore
instancia-do-verified-access
├── provedores-de-confianca
│   ├── identidade  # Identity Center ou OIDC: quem é, de que grupo
│   └── aparelho  # CrowdStrike, Jamf, JumpCloud: está em dia?
├── grupo  # a regra comum de vários sistemas
│   ├── endpoint-painel  # painel.quitanda.com.br
│   └── endpoint-estoque  # com regra própria, mais dura
└── registros  # cada pedido, permitido ou não
```

## A regra

As regras são escritas em **Cedar**, uma linguagem da AWS de código aberto:

```text politica.cedar
permit(principal, action, resource)
when {
  context.identidade.groups has "codigo-do-grupo-estoque" &&
  context.identidade.user.email.verified == true &&
  context.aparelho.risk == "LOW"
};
```

Lê-se: permita quando a pessoa é do grupo **e** o e-mail foi confirmado **e** o aparelho está com risco baixo. Não existe regra? **Tudo é negado**. É o contrário de um grupo de segurança esquecido aberto.

Os nomes `identidade` e `aparelho` são os que você deu aos provedores. Uma letra diferente, e a regra não casa com nada: a pessoa certa é barrada. O registro com o contexto recebido, ligado em `include_trust_context`, mostra exatamente o que chegou.

## Em Terraform

```hcl acesso.tf
resource "aws_verifiedaccess_trust_provider" "pessoas" {
  policy_reference_name    = "identidade"
  trust_provider_type      = "user"
  user_trust_provider_type = "iam-identity-center"
}

resource "aws_verifiedaccess_instance" "casa" {
  description = "sistemas internos"
}

resource "aws_verifiedaccess_instance_trust_provider_attachment" "pessoas" {
  verifiedaccess_instance_id       = aws_verifiedaccess_instance.casa.id
  verifiedaccess_trust_provider_id = aws_verifiedaccess_trust_provider.pessoas.id
}

resource "aws_verifiedaccess_group" "internos" {
  verifiedaccess_instance_id = aws_verifiedaccess_instance_trust_provider_attachment.pessoas.verifiedaccess_instance_id
  policy_document            = <<-CEDAR
    permit(principal, action, resource)
    when { context.identidade.groups has "codigo-do-grupo-estoque" };
  CEDAR
}

resource "aws_verifiedaccess_endpoint" "painel" {
  verified_access_group_id = aws_verifiedaccess_group.internos.id
  endpoint_type            = "load-balancer"
  attachment_type          = "vpc"
  application_domain       = "painel.quitanda.com.br"
  domain_certificate_arn   = var.certificado
  endpoint_domain_prefix   = "painel"
  security_group_ids       = [var.grupo]

  load_balancer_options {
    load_balancer_arn = var.alb
    port              = 443
    protocol          = "https"
    subnet_ids        = var.subredes
  }
}

variable "certificado" { type = string }
variable "grupo" { type = string }
variable "alb" { type = string }
variable "subredes" { type = list(string) }
```

```text terraform validate
Success! The configuration is valid.
```

O ALB continua **interno**, sem endereço público. Só o Verified Access aparece na internet.

## O que o seu sistema recebe

Cada pedido aprovado chega com o cabeçalho `x-amzn-ava-user-context`: um [JWT](/conceitos/jwt-usos-e-cuidados) assinado, com a identidade. **Confira a assinatura.** Um sistema que lê o nome do cabeçalho sem conferir acredita em qualquer um que o alcance por dentro da rede.

## Quanto custa

São Paulo, janeiro de 2027: US$ 0,40 por sistema por **hora** e US$ 0,02 por GB.

```py conta.py
for sistemas in (1, 5, 30):
    print(f"{sistemas:>2} sistemas, 50 GB   US$ {sistemas * 0.40 * 730 + 50 * 0.02:>8.2f} por mês")
```

```bash
python3 conta.py
```

```text saída
 1 sistemas, 50 GB   US$   293.00 por mês
 5 sistemas, 50 GB   US$  1461.00 por mês
30 sistemas, 50 GB   US$  8761.00 por mês
```

São quase US$ 300 por sistema ao mês, ligado ou não o uso. Trinta painéis pequenos pedem outra saída: juntá-los atrás de **um** ALB, com um só endpoint e vários caminhos, ou a alternativa abaixo.

## As alternativas

```ramos
O que você quer proteger?
Um ou dois painéis, sem exigir estado do aparelho -> ALB com login OIDC na regra. Custa o que o ALB já custa
Terminal em servidores -> Session Manager, sem porta aberta
Sistemas críticos, com aparelho conferido -> Verified Access
Rede inteira, impressora, sistema antigo -> Client VPN
```

A primeira linha atende muita empresa pequena. O ALB faz o login, manda a identidade assinada no cabeçalho, e pronto.

Ele também atende TCP, como um banco, com um programa cliente no notebook. Só IPv4, e sem UDP.

## Zero trust não é um produto

Ligar o Verified Access não torna ninguém "zero trust". A ideia inclui:

- **Serviço com serviço**: cada chamada assinada pelo IAM, ou com [mTLS](/conceitos/certificados-privados-e-mtls-na-aws), mesmo dentro da VPC.
- **Permissão estreita** e sessão curta.
- **Dados com cerca própria**: o [perímetro](/conceitos/perimetro-de-dados-identidade-recurso-e-rede-na-aws).
- **Registro** de tudo.

A rede continua tendo valor. Ela só deixa de ser a **única** prova.

> [!nao] Comece por um sistema
>
> Escolha um que várias pessoas usam de casa e que não seja crítico. Mantenha a VPN ao lado por um mês. As regras de aparelho são onde mais gente boa é barrada.

> [!atencao] O aparelho que não é da empresa
>
> A regra de aparelho exige um agente instalado. O contador de fora, o celular pessoal e o computador emprestado não têm. Decida antes se eles ficam de fora ou se ganham um grupo próprio, com acesso menor.
