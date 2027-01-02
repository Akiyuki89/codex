> [!definicao]
>
> **AWS Client VPN** é uma VPN gerenciada para **pessoas**. Cada uma instala um cliente do OpenVPN no computador, se identifica, e passa a alcançar os endereços internos da VPC.

> [!analogia] A entrada de funcionários
>
> Os fregueses entram pela frente. Atrás há outra porta: o funcionário mostra o crachá, a catraca confere na lista, e ele chega ao corredor de serviço. De lá, o crachá abre **algumas** salas. E quem foi demitido ontem encontra a catraca travada hoje.

```animacao
entrada-de-funcionarios-aws
```

## Antes: você precisa mesmo?

```ramos
O que a pessoa quer acessar?
Um servidor, para administrar -> Session Manager. Sem VPN, sem porta aberta, sem preço por hora
O banco, para uma consulta de vez em quando -> Túnel do Session Manager até ele
Um site interno -> ALB com login da empresa, ou o Verified Access
Vários sistemas internos, o dia inteiro -> Client VPN
Um escritório inteiro -> Site-to-Site VPN
```

O [Session Manager](/conceitos/conectar-com-session-manager-no-ec2) cobre muitos casos de times pequenos.

## Como é por dentro

**Do notebook ao relatório**

```fluxo
Notebook, com o cliente instalado
Endpoint do Client VPN, porta 443 | confere quem é
A pessoa recebe um endereço da faixa dos clientes | 10.250.0.7
Uma placa de rede na sua sub-rede | troca a origem pelo endereço dela
Regra de autorização: este grupo pode ir a 10.20.0.0/16?
Security group do sistema | vê a placa, e não o 10.250.0.7
```

Há **três** filtros em sequência, e os três precisam deixar: a rota do endpoint, a regra de autorização e o security group. Conectou e nada abre? Falta um deles, quase sempre a regra de autorização, que nasce vazia.

## Três formas de dizer quem é

| Forma | Bom para | Cuidado |
| --- | --- | --- |
| Certificado | Time pequeno, teste | O certificado vale para quem o tiver. Roubo de notebook pede revogação |
| Login da empresa (SAML) | Quem já usa Google, Entra ID ou Okta | É a melhor: demitiu lá, bloqueou aqui, e traz o segundo fator |
| Active Directory | Empresas com AD | Pede o Directory Service |

## Os certificados, na prática

Com a primeira forma, você vira uma pequena autoridade certificadora. Aqui, com o `openssl`, para ver as peças:

```bash
# a autoridade da quitanda: guarde esta chave fora de qualquer servidor
openssl req -x509 -newkey rsa:2048 -nodes -days 1825 -keyout ca.key -out ca.crt -subj "/CN=Quitanda VPN" 2>/dev/null

# o certificado de uma pessoa, por 90 dias
openssl req -newkey rsa:2048 -nodes -keyout bia.key -out bia.csr -subj "/CN=bia.vpn.quitanda.com.br" 2>/dev/null
printf 'extendedKeyUsage=clientAuth\n' > ext.txt
openssl x509 -req -in bia.csr -CA ca.crt -CAkey ca.key -CAcreateserial -days 90 -extfile ext.txt -out bia.crt 2>/dev/null

openssl verify -CAfile ca.crt -purpose sslclient bia.crt
openssl x509 -in bia.crt -noout -subject -ext extendedKeyUsage
```

```text saída
bia.crt: OK
subject=CN=bia.vpn.quitanda.com.br
X509v3 Extended Key Usage: 
    TLS Web Client Authentication
```

Quem sai da empresa entra numa **lista de revogação**, que você publica no endpoint. Esquecer esse passo deixa a porta aberta até o certificado vencer. É o motivo para preferir o login da empresa.

## O endpoint

Conferido com `terraform validate`; o emulador não cria este serviço.

```hcl clientvpn.tf
resource "aws_ec2_client_vpn_endpoint" "time" {
  description            = "Acesso do time"
  client_cidr_block      = "10.250.0.0/22" # não pode bater com a VPC, e não muda depois
  server_certificate_arn = var.certificado
  split_tunnel           = true # só o que é da VPC entra no túnel
  session_timeout_hours  = 8
  vpc_id                 = var.vpc
  security_group_ids     = [aws_security_group.vpn.id]
  authentication_options {
    type              = "federated-authentication"
    saml_provider_arn = var.saml
  }
  connection_log_options { enabled = false } # em produção, ligue
}

resource "aws_ec2_client_vpn_network_association" "a" {
  client_vpn_endpoint_id = aws_ec2_client_vpn_endpoint.time.id
  subnet_id              = var.sub_rede
}

resource "aws_ec2_client_vpn_authorization_rule" "financeiro" {
  client_vpn_endpoint_id = aws_ec2_client_vpn_endpoint.time.id
  target_network_cidr    = "10.20.16.0/20"
  access_group_id        = "financeiro" # só este grupo do login da empresa
}
```

O resultado:

```text saída
Success! The configuration is valid.
```

**`split_tunnel`** merece atenção. Desligado, que é o padrão, **toda** a internet da pessoa passa pela AWS: vídeos, reuniões, tudo, e você paga a saída. Ligado, só o que é da VPC entra.

## Quanto custa

Em São Paulo, em 1º de janeiro de 2027: US$ 0,15 por hora por associação de sub-rede, **mesmo sem ninguém conectado**, e US$ 0,05 por hora por pessoa conectada.

```py conta.py
def mes(associacoes, pessoas, horas_por_dia, dias=22):
    return associacoes * 730 * 0.15, pessoas * horas_por_dia * dias * 0.05
for a, p, h in [(1, 5, 2), (2, 10, 8), (2, 50, 8)]:
    fixo, uso = mes(a, p, h)
    print(f"{a} sub-rede(s), {p:>2} pessoas, {h} h por dia: fixo {fixo:>6.2f} + uso {uso:>6.2f} = US$ {fixo+uso:.2f}".replace(".", ","))
```

```bash
python3 conta.py
```

```text saída
1 sub-rede(s),  5 pessoas, 2 h por dia: fixo 109,50 + uso  11,00 = US$ 120,50
2 sub-rede(s), 10 pessoas, 8 h por dia: fixo 219,00 + uso  88,00 = US$ 307,00
2 sub-rede(s), 50 pessoas, 8 h por dia: fixo 219,00 + uso 440,00 = US$ 659,00
```

Se a VPC tem Internet Gateway, somam-se os endereços públicos das placas. Desligar a associação à noite, com um script, corta a parte fixa.

## Novidades de 2026

- Em janeiro, um modo de criação rápida no console, com poucas perguntas.
- Em abril, a ligação direta com o [Transit Gateway](/conceitos/aws-transit-gateway), sem uma VPC no meio. Antes, alcançar várias VPCs exigia rotas por uma delas.
- O estado do computador pode entrar na decisão, com ferramentas como CrowdStrike e Jamf.

> [!nao] A faixa dos clientes
>
> Ela vai de /22 a /12, e parte dos endereços fica com a própria AWS para garantir disponibilidade. Reserve ao menos o dobro do número de pessoas.

> [!atencao] VPN não é salvo-conduto
>
> Quem entra não deve enxergar tudo. Uma regra por grupo, para a faixa que ele usa, faz um notebook roubado valer bem menos. E ligue o registro de conexões: é a única resposta para "quem entrou no sábado?".
