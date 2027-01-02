> [!definicao]
>
> O sistema de estoque roda em um computador do depósito desde 2014, e não vai sair de lá neste ano. A loja na AWS precisa perguntar a ele "quantas cestas há?". Uma **VPN entre redes** cria um túnel cifrado pela internet, e os dois lados passam a se falar como vizinhos.

> [!analogia] O túnel entre dois prédios
>
> Dois prédios da mesma empresa, com uma rua no meio. Em vez de atravessar na chuva, constrói-se um **túnel** com porta dos dois lados. Aliás, dois túneis, porque um entra em obras. E a porta do outro lado abre para **uma sala**, e não para o prédio inteiro.

```animacao
tunel-entre-predios-aws
```

## Qual ligação?

```ramos
O que o depósito precisa?
O depósito só envia dados, de tempos em tempos -> nem precisa de túnel: ele chama a API por HTTPS
A AWS precisa chamar o depósito, com pouco volume -> VPN entre redes, pronta em um dia
Muitos gigabytes, ou atraso sempre igual -> Direct Connect, que leva semanas
Só administrar o servidor -> Session Manager, com um agente instalado nele
```

A primeira opção é a melhor sempre que couber. Um programinha no depósito que **empurra** o estoque a cada minuto não abre caminho nenhum para dentro da empresa.

Neste caso, o sistema antigo só responde perguntas, então vai o túnel.

## Primeiro, os endereços

Se as duas redes usam a mesma faixa, o roteador não sabe para que lado mandar. Descubra **antes** de criar a VPC:

```py redes.py
def conferir(empresa, nuvem):
    a, b = [ipaddress.ip_network(r) for r in empresa], ipaddress.ip_network(nuvem)
    return [str(r) for r in a if r.overlaps(b)]

if __name__ == "__main__":
    *empresa, nuvem = sys.argv[1:]
    choque = conferir(empresa, nuvem)
    print(f"{nuvem}: " + ("conflito com " + ", ".join(choque) if choque else "livre"))
    sys.exit(bool(choque))
```

```bash
python3 redes.py 192.168.10.0/24 10.0.0.0/8 10.20.0.0/16
python3 redes.py 192.168.10.0/24 10.0.0.0/8 172.20.0.0/16
```

```text saída
10.20.0.0/16: conflito com 10.0.0.0/8
172.20.0.0/16: livre
```

A empresa usa `10.0.0.0/8` em algum canto, e a VPC que parecia livre bate nela. Mudar a faixa de uma VPC em uso é uma mudança de casa. Por isso a pergunta vem primeiro.

## O túnel

```hcl main.tf
resource "aws_customer_gateway" "loja" {
  type       = "ipsec.1"
  ip_address = var.ip_da_empresa
  bgp_asn    = 65000
}

resource "aws_vpn_gateway" "nuvem" { vpc_id = var.vpc }

resource "aws_vpn_connection" "loja" {
  type                = "ipsec.1"
  customer_gateway_id = aws_customer_gateway.loja.id
  vpn_gateway_id      = aws_vpn_gateway.nuvem.id
  static_routes_only  = false # as rotas são anunciadas por BGP, e a troca de túnel é automática

  tunnel1_ike_versions                 = ["ikev2"]
  tunnel1_phase1_encryption_algorithms = ["AES256-GCM-16"]
  tunnel1_phase1_dh_group_numbers      = [20]
  tunnel1_phase2_encryption_algorithms = ["AES256-GCM-16"]
  tunnel1_phase2_dh_group_numbers      = [20]
  # … o segundo túnel, igual
}
```

Uma conexão traz **dois túneis**, em lugares diferentes da AWS. Configure os dois no roteador do depósito. A AWS faz manutenção em um por vez, e quem ligou só um fica sem rede nesse dia.

`static_routes_only = false` liga o **BGP**, a conversa em que os roteadores contam um ao outro quais redes alcançam. Com ele, se um túnel cai, o tráfego passa ao outro em segundos, sem ninguém acordar.

As opções de cifra tiram os métodos velhos, que continuam aceitos por padrão.

## Só uma porta

```hcl main.tf
# a API só alcança um computador, em uma porta
resource "aws_vpc_security_group_egress_rule" "estoque" {
  security_group_id = var.grupo_api
  cidr_ipv4         = var.servidor_estoque
  from_port         = 8443
  to_port           = 8443
  ip_protocol       = "tcp"
}
```

Um computador, uma porta. O túnel liga as **redes**, e as regras é que decidem quem passa. Repita a regra no firewall do depósito: se um lado errar, o outro segura. E a conversa por dentro continua em HTTPS, porque o túnel termina no roteador, e dali em diante é a rede do depósito.

## E quando cair?

Internet de depósito cai. Se cada página da loja perguntar o estoque ao vivo, a loja cai junto. O desenho:

**A loja não espera o depósito**

```fluxo
A cada minuto | uma função pergunta o estoque e guarda na AWS
Cliente abre a página | lê a cópia, com a hora dela
Túnel caiu | a cópia envelhece, e a loja continua
Cópia com mais de 15 minutos | mostra "confirmaremos o estoque por e-mail"
Túnel voltou | a próxima pergunta acerta tudo
```

Os pedidos que precisam **chegar** ao depósito esperam em uma fila, que os guarda por até 14 dias.

## Testar o caminho

```text cada passo prova um pedaço
1. túnel            painel da VPN: os dois em "UP"
2. rotas            a tabela da sub-rede mostra 192.168.10.0/24 pela VPN
3. caminho          Reachability Analyzer, da função até o roteador virtual
4. porta            de dentro da VPC: curl -v https://192.168.10.20:8443/saude
5. queda            desligue um túnel: o passo 4 continua respondendo
```

| O que aparece | Causa comum |
|---|---|
| Túnel não sobe | chave combinada ou cifra diferentes nos dois lados |
| Túnel em pé, e nada passa | falta a rota de **volta**, no depósito |
| Funciona o pequeno, trava o grande | tamanho do pacote: o túnel gasta uns bytes; ajuste o MSS no roteador |
| Cai depois de minutos parado | ninguém manteve a conversa; ligue o BGP, que fala sempre |

## Quanto custa

```text um mês
Site-to-Site VPN, ligada               730 horas  US$     36,50
Saída para a internet                       5 GB  US$      0,75
CloudWatch, alarmes                    2 alarmes  US$      0,27
EventBridge Scheduler, disparos  43.800 disparos  US$      0,07
Lambda, chamadas                 43.800 chamadas  US$      0,01
Lambda, tempo (ARM)                   3.285 GB-s  US$      0,04
---------------------------------------------------------------
Total do mês                                      US$     37,65
```

Se a função mora em uma sub-rede privada e também fala com a internet, some o NAT. Preços de janeiro de 2027.

## O que vigiar

Um alarme para **cada** túnel. Se só houver um para "a VPN caiu", você descobre que estava com um túnel só quando perder o segundo.

```hcl main.tf
resource "aws_cloudwatch_metric_alarm" "tunel" {
  for_each            = { um = aws_vpn_connection.loja.tunnel1_address, dois = aws_vpn_connection.loja.tunnel2_address }
  alarm_name          = "vpn-tunel-${each.key}"
  namespace           = "AWS/VPN"
  metric_name         = "TunnelState"
  dimensions          = { VpnId = aws_vpn_connection.loja.id, TunnelIpAddress = each.value }
  statistic           = "Maximum"
  comparison_operator = "LessThanThreshold"
  threshold           = 1
  period              = 300
  evaluation_periods  = 1
  treat_missing_data  = "breaching"
}
```

O `treat_missing_data = "breaching"` faz o silêncio tocar o alarme também.

## O que foi testado

A conferência de endereços rodou, e o Terraform planeja oito recursos. Nenhum túnel foi criado: a configuração do roteador depende da marca, e a AWS fornece um arquivo pronto para as mais comuns.

Este foi o último projeto do módulo. Para voltar ao começo da escolha, veja [qual serviço usar](/conceitos/ecs-eks-lambda-ou-ec2-qual-usar).

> [!atencao] O túnel funciona nos dois sentidos
>
> Ele deixa a AWS chegar ao depósito, e também o depósito chegar à AWS. Um computador infectado lá, com a máquina do caixa sem atualização desde 2019, passa a ser vizinho da sua API. Feche a entrada vinda do depósito, a não ser o que for pedido por escrito.
