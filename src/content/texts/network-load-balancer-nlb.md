> [!definicao]
>
> **Network Load Balancer** distribui **conexões**, e não pedidos. Ele olha só os endereços e as portas, escolhe um servidor e repassa tudo para ele até a conversa acabar.

> [!analogia] O carteiro
>
> O carteiro não abre a carta. Lê o endereço no envelope e entrega. Por isso anda depressa e serve para qualquer carta: conta, cartão de Natal, intimação. Não peça a ele para separar "só as que falam de tomate": isso é trabalho da recepcionista, que lê.

```animacao
carteiro-sem-abrir-aws
```

## ALB ou NLB

| | [ALB](/conceitos/application-load-balancer-alb) | NLB |
| --- | --- | --- |
| Entende | HTTP, HTTPS, gRPC, WebSocket | Qualquer coisa sobre TCP, UDP ou QUIC |
| Escolhe por | Host, caminho, cabeçalho | Só porta |
| Endereço fixo | Não | Sim, um por zona |
| Quem o servidor vê | O balanceador | O cliente, em muitos casos |
| Pico de zero a milhões | Cresce em minutos | Na hora |
| Distribui por | Pedido | Conexão |
| WAF na frente | Sim | Não |
| [PrivateLink](/conceitos/aws-privatelink) | Por trás de um NLB | Direto |

## Como ele escolhe o servidor

Uma conta sobre os dados da conexão (*hash*) aponta um alvo. A mesma conexão sempre dá o mesmo resultado, sem guardar tabela na entrada. Veja a ideia:

```py hash.py
import hashlib
from collections import Counter

alvos = ["10.20.16.9", "10.20.32.4", "10.20.48.7"]
def escolhe(ip, porta, destino=("198.51.100.7", 443), alvos=alvos):
    chave = f"tcp|{ip}|{porta}|{destino}".encode()
    return alvos[int(hashlib.sha256(chave).hexdigest(), 16) % len(alvos)]

print("mesma conexão, três pacotes:", {escolhe("203.0.113.5", 51000) for _ in range(3)})
print("mesmo cliente, outra porta :", escolhe("203.0.113.5", 51001), escolhe("203.0.113.5", 51002))
print("3000 conexões:", sorted(Counter(escolhe("203.0.113.5", p) for p in range(40000, 43000)).values()))
```

```bash
python3 hash.py
```

```text saída
mesma conexão, três pacotes: {'10.20.32.4'}
mesmo cliente, outra porta : 10.20.48.7 10.20.48.7
3000 conexões: [954, 1012, 1034]
```

A conta real é da AWS, mas a consequência é a mesma: a divisão é por **conexão**. Se um cliente abre uma só e passa o dia nela, como um gRPC ou um banco, todo o trabalho dele cai num servidor. Muitos clientes, boa divisão. Poucos, nem tanto.

## Criar com endereço fixo

```bash
# ORIGEM e DESTINO guardam os dois Elastic IPs, um para cada zona
NLB=$(aws elbv2 create-load-balancer --name quitanda-maquininhas --type network \
  --security-groups $SG \
  --subnet-mappings SubnetId=$SUB_A,AllocationId=$ORIGEM SubnetId=$SUB_B,AllocationId=$DESTINO \
  --query 'LoadBalancers[0].LoadBalancerArn' --output text)

TG=$(aws elbv2 create-target-group --name maquininhas --protocol TCP --port 7000 \
  --target-type ip --vpc-id $VPC --query 'TargetGroups[0].TargetGroupArn' --output text)

aws elbv2 create-listener --load-balancer-arn $NLB --protocol TCP --port 7000 \
  --default-actions Type=forward,TargetGroupArn=$TG \
  --query 'Listeners[0].[Protocol,Port,DefaultActions[0].Type]' --output text
```

```text saída
TCP	7000	forward
```

As maquininhas de cartão da quitanda falam um protocolo próprio em TCP, e a empresa delas só libera saída para **dois endereços**. É o caso típico. O comando rodou num [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).

Ponha um security group **na criação**. Um NLB que nasce sem nenhum não pode ganhar um depois: só recriando.

## Cada zona por si

Por padrão, a ponta da zona A só entrega a alvos da zona A. Com números desiguais, o peso fica torto:

```py zonas.py
alvos = {"a": 1, "b": 4}
for cruza in (False, True):
    print("cruzando zonas:" if cruza else "cada zona por si:")
    for z, n in alvos.items():
        parte = 100 / sum(alvos.values()) if cruza else 50 / n
        print(f"  zona {z}: {n} alvo(s), {parte:.1f}% do tráfego em cada".replace(".", ","))
```

```bash
python3 zonas.py
```

```text saída
cada zona por si:
  zona a: 1 alvo(s), 50,0% do tráfego em cada
  zona b: 4 alvo(s), 12,5% do tráfego em cada
cruzando zonas:
  zona a: 1 alvo(s), 20,0% do tráfego em cada
  zona b: 4 alvo(s), 20,0% do tráfego em cada
```

Ligar o *cross-zone* iguala, e passa a cobrar US$ 0,01 por GB em cada sentido entre zonas. No ALB ele já vem ligado e não tem essa cobrança. Prefira manter o mesmo número de alvos por zona.

## Quem o servidor vê

Com alvos por instância, o servidor enxerga o **endereço do cliente**. Com alvos por IP em TCP e TLS, enxerga o do balanceador, a menos que você ligue `preserve_client_ip`.

Isso muda o filtro: se o servidor vê o cliente, o security group dele precisaria aceitar o mundo. Com um grupo **no NLB**, resolve-se citando esse grupo, como no ALB.

Há uma armadilha com o endereço preservado: um servidor que chama o balanceador e **cai em si mesmo** recebe um pacote que parece vir dele próprio, e a conexão trava. Aparece como *timeout* uma vez a cada tantas chamadas. Desligue a preservação nesses casos.

## Tempo parado

Uma conexão TCP sem tráfego por **350 segundos** é esquecida. O valor vai de 60 a 6.000. Passado o prazo, o próximo pacote recebe um `RST`, e o programa vê `Connection reset by peer`. Ligue o *keep-alive* com intervalo menor.

## Quanto custa

Em São Paulo, em 1º de janeiro de 2027, com duas zonas e uso baixo:

```text Conta do mês
Network Load Balancer, ligado      730 horas  US$     24,82
Network Load Balancer, uso     146 NLCU-hora  US$      1,20
Endereço IPv4 público            1.460 horas  US$      7,30
-----------------------------------------------------------
Total do mês                                  US$     33,32
```

```ramos
Quando o NLB é o certo?
Jogo, telefonia, MQTT, banco de dados -> Sim
Parceiro exige lista de endereços -> Sim, com Elastic IP
Oferecer serviço por PrivateLink -> Sim
Quero endereço fixo **e** regras por caminho -> NLB na frente, com o ALB como alvo
Site comum -> Não. ALB, com WAF
```

> [!nao] TLS nele
>
> O NLB também termina TLS, com certificado do [ACM](/conceitos/aws-certificate-manager). Use quando o protocolo não é HTTP e você não quer cuidar de certificado em cada servidor.

> [!atencao] Saudável nem sempre é vivo
>
> O teste padrão é "a porta abriu?". Um programa travado continua com a porta aberta. Configure o teste por HTTP, numa rota que confere de verdade, mesmo que o tráfego seja TCP.
