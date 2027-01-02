> [!definicao]
>
> **AWS Global Accelerator** dá ao seu sistema **dois endereços fixos**, anunciados de mais de cem lugares do mundo ao mesmo tempo. Quem acessa entra na rede da AWS perto de casa, e viaja por ela até a sua região.

> [!analogia] O acesso à via expressa
>
> Para atravessar a cidade há as ruas, com semáforo e obra, ou a via expressa. O problema nunca foi a via: era chegar até ela. A prefeitura abriu **um acesso em cada bairro**, todos com a mesma placa. Cada um entra no mais próximo, e o resto do caminho é livre. A distância é a mesma. Os semáforos é que ficaram para trás.

```animacao
acesso-a-via-expressa-aws
```

## Como dois endereços estão em toda parte

A técnica se chama **anycast**: vários lugares anunciam o mesmo endereço, e a própria internet leva cada pessoa ao mais próximo.

**De um jogador em Lima ao servidor em São Paulo**

```fluxo
Celular em Lima | liga para 75.2.x.x
Ponto da AWS mais próximo | o mesmo endereço existe em dezenas de países
Rede privada da AWS | caminho estável, sem passar por dez operadoras
NLB, ALB ou servidor em São Paulo
```

Os dois endereços pertencem a grupos de equipamentos separados. Se um falha, o programa tenta o outro.

## O que ele não faz

Ele **não encurta a distância**. De Lisboa a São Paulo, a luz na fibra leva uns 80 milissegundos para ir e voltar, e nenhum serviço muda isso. O ganho está na regularidade: menos pacotes perdidos, menos variação.

```py luz.py
def ida_e_volta(km, fator=1.0):
    return 2 * km * fator / 200_000 * 1000   # a luz na fibra anda uns 200 mil km/s
for cidade, km in {"Lima": 3470, "Miami": 6570, "Lisboa": 7930, "Tóquio": 18540}.items():
    print(f"{cidade:<7} {km:>6} km  mínimo físico {ida_e_volta(km):>4.0f} ms   com cabos reais (x1,5) {ida_e_volta(km, 1.5):>4.0f} ms")
```

```bash
python3 luz.py
```

```text saída
Lima      3470 km  mínimo físico   35 ms   com cabos reais (x1,5)   52 ms
Miami     6570 km  mínimo físico   66 ms   com cabos reais (x1,5)   99 ms
Lisboa    7930 km  mínimo físico   79 ms   com cabos reais (x1,5)  119 ms
Tóquio   18540 km  mínimo físico  185 ms   com cabos reais (x1,5)  278 ms
```

Meça antes de contratar: a AWS tem uma página pública que compara, do seu navegador, os dois caminhos até cada região.

## A troca rápida

Este é o motivo mais forte. Com DNS, trocar de região leva o teste **mais o TTL**, e alguns aparelhos guardam o endereço por horas. Aqui o endereço é o mesmo, e quem muda é o destino por trás.

| | [Failover de DNS](/conceitos/health-checks-e-troca-automatica-de-destino-na-aws) | Global Accelerator |
| --- | --- | --- |
| O cliente precisa reconsultar | Sim | Não |
| Tempo de troca | Um a vários minutos | Menos de um minuto |
| Dividir tráfego entre regiões | Por pergunta, aproximado | Por conexão, com um botão de 0 a 100 |
| Preço fixo | Centavos | US$ 18,25 por mês |

O botão chama-se **traffic dial**, e serve para esvaziar uma região antes de uma manutenção.

## Montar

Conferido com `terraform validate`; o emulador não cria este serviço.

```hcl acelerador.tf
resource "aws_globalaccelerator_accelerator" "pedidos" {
  name            = "quitanda"
  ip_address_type = "IPV4"
  enabled         = true
}

resource "aws_globalaccelerator_listener" "tcp" {
  accelerator_arn = aws_globalaccelerator_accelerator.pedidos.arn
  protocol        = "TCP"
  port_range {
    from_port = 443
    to_port   = 443
  }
}

resource "aws_globalaccelerator_endpoint_group" "regiao" {
  for_each                      = { "sa-east-1" = var.nlb_sp, "us-east-1" = var.nlb_va }
  listener_arn                  = aws_globalaccelerator_listener.tcp.arn
  endpoint_group_region         = each.key
  traffic_dial_percentage       = 100
  health_check_interval_seconds = 10
  threshold_count               = 3
  endpoint_configuration {
    endpoint_id                    = each.value
    weight                         = 100
    client_ip_preservation_enabled = true
  }
}

output "enderecos" {
  value = aws_globalaccelerator_accelerator.pedidos.ip_sets[0].ip_addresses
}
```

O resultado:

```text saída
Success! The configuration is valid.
```

Ele aceita como destino ALB, NLB, servidores EC2 e Elastic IPs. Com um ALB, o balanceador pode ser **interno**: só o acelerador o alcança.

## Quanto custa

Uma taxa de US$ 0,025 por hora, mais um adicional por GB que depende de onde a pessoa está e de onde está o servidor, **em cima** da saída normal. Para servidores em São Paulo, em janeiro de 2027: clientes na própria América do Sul, US$ 0,024 por GB; nos Estados Unidos, US$ 0,032; na Europa, US$ 0,035; na Ásia, US$ 0,041 ou mais.

```bash
python3 -c '
fixo = 730*0.025; ipv4 = 2*730*0.005; gb = 500
print(f"fixo {fixo:.2f} + endereços {ipv4:.2f} + adicional {gb*0.024:.2f} + saída {(gb-100)*0.15:.2f} = US$ {fixo+ipv4+gb*0.024+(gb-100)*0.15:.2f}".replace(".", ","))'
```

```text saída
fixo 18,25 + endereços 7,30 + adicional 12,00 + saída 60,00 = US$ 97,55
```

## Ele, CloudFront ou nada

```ramos
O que você entrega?
Site, fotos, vídeos, API em HTTP -> CloudFront
Jogo, voz, telemetria, qualquer UDP -> Global Accelerator
Parceiros que liberam endereço fixo, com duas regiões -> Global Accelerator
Parceiros que liberam endereço fixo, com uma região -> NLB com Elastic IP
Clientes todos no Brasil, servidor em São Paulo -> Nada. O ganho não paga a conta
```

Os dois não competem por site: a CloudFront guarda cópias e entende HTTP, e também entra na rede da AWS perto do cliente.

> [!nao] O painel mora no Oregon
>
> O serviço é global, e os comandos da linha de comando precisam de `--region us-west-2`. Quem esquece vê um erro de endereço que não existe.

> [!atencao] Apagou, perdeu os endereços
>
> Os dois endereços são seus enquanto o acelerador existir. Desativar conserva. **Apagar** devolve, e eles não voltam. Se parceiros os liberaram no firewall, proteja com `prevent_destroy` ou traga a sua própria faixa.
