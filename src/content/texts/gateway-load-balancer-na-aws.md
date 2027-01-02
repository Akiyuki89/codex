> [!definicao]
>
> **Gateway Load Balancer** distribui o tráfego de uma rede entre vários **firewalls virtuais** e o devolve ao caminho original. É a peça que permite usar, na AWS, o mesmo produto de segurança que a empresa já tem no escritório.

> [!analogia] O desvio para a balança
>
> Na rodovia, a placa manda todo caminhão entrar no posto de pesagem. Há cinco balanças, e um fiscal aponta a livre. O caminhão é pesado e volta à estrada no mesmo ponto, com a mesma carga e o mesmo destino. Quem espera a entrega nem sabe que houve parada. Os que passaram do peso não voltam.

```animacao
posto-de-pesagem-aws
```

## O problema que ele resolve

Um firewall num servidor só é um gargalo e um ponto único de falha. Dois ou mais pedem que alguém divida o tráfego. Um balanceador comum **troca o endereço de destino** pelo do servidor, e aí o firewall não sabe mais para onde o pacote ia. Este não troca nada: ele **embrulha**.

**A viagem com o desvio**

```fluxo
Servidor da quitanda | 10.20.16.9 para 198.51.100.7
Tabela de rotas | 0.0.0.0/0 aponta para o endpoint do GWLB
Endpoint (GWLBe), na sua VPC
Gateway Load Balancer, na VPC de segurança | embrulha o pacote inteiro em GENEVE
Firewall número 3 | desembrulha, examina, embrulha de volta
Volta pelo mesmo caminho até o endpoint
Segue para a internet, igual ao que saiu
```

**GENEVE** é o nome do embrulho, na porta UDP 6081. Os produtos dos grandes fabricantes já o entendem. O embrulho guarda o pacote original sem um byte trocado.

## A ida e a volta no mesmo fiscal

Um firewall precisa ver a conversa **inteira**. O GWLB garante isso com uma conta que dá o mesmo resultado nos dois sentidos:

```py simetria.py
import hashlib

firewalls = ["fw-1", "fw-2", "fw-3"]
def escolhe(a, b, ordenado):
    pontas = sorted([a, b]) if ordenado else [a, b]
    return firewalls[int(hashlib.sha256(str(pontas).encode()).hexdigest(), 16) % 3]

conversas = [(("10.20.16.9", p), ("198.51.100.7", 443)) for p in range(50000, 50600)]
for ordenado in (False, True):
    partidas = sum(escolhe(a, b, ordenado) != escolhe(b, a, ordenado) for a, b in conversas)
    print(f"{'conta simétrica' if ordenado else 'conta comum':<16} conversas partidas entre dois firewalls: {partidas} de 600")
```

```bash
python3 simetria.py
```

```text saída
conta comum      conversas partidas entre dois firewalls: 401 de 600
conta simétrica  conversas partidas entre dois firewalls: 0 de 600
```

Com a conta comum, a maior parte das conversas teria a ida num firewall e a volta em outro, e seria derrubada.

Com [Transit Gateway](/conceitos/aws-transit-gateway) na frente, ligue nele o **modo appliance**, pelo mesmo motivo: sem ele, a volta pode entrar por outra zona.

## Como se monta

Duas metades, geralmente em contas diferentes:

```bash
# na conta de segurança: o grupo dos firewalls
aws elbv2 create-target-group --name firewalls --protocol GENEVE --port 6081 \
  --vpc-id $VPC --target-type instance \
  --health-check-protocol HTTP --health-check-port 80 --health-check-path /saude \
  --query 'TargetGroups[0].[Protocol,Port,HealthCheckPath]' --output text
```

```text saída
GENEVE	6081	/saude
```

Depois:

1. Crie o balanceador com `--type gateway` nas sub-redes dos firewalls e um listener que manda para o grupo.
2. Publique-o como serviço, do mesmo jeito que no [PrivateLink](/conceitos/aws-privatelink).
3. Em cada VPC protegida, crie um endpoint do tipo `GatewayLoadBalancer`, numa sub-rede própria por zona.
4. Mude as rotas: a sub-rede protegida aponta para o endpoint, e a sub-rede do endpoint aponta para o Internet Gateway.
5. Prenda uma tabela ao Internet Gateway, para a **volta** também passar pelo endpoint.

O quinto passo é o esquecido. O comando acima rodou num [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), e o resto pede equipamentos de verdade.

## Quando um firewall cai

O GWLB para de mandar conversas **novas** para ele. As que já estavam lá ficam presas a ele, a menos que você configure a redistribuição (`target_failover`). E se todos caírem, a escolha é sua, e precisa ser feita antes:

```ramos
Todos os firewalls caíram. E agora?
Sem inspeção, ninguém passa -> É o padrão. Seguro, e o sistema para
Não posso parar por causa do firewall -> Um alarme que troca a rota para o portão, sem inspeção
Quero evitar a pergunta -> Três zonas, dois firewalls em cada, e teste a queda
```

## Quanto custa

Em São Paulo, em 1º de janeiro de 2027: o balanceador, US$ 0,0189 por hora mais US$ 0,0055 por unidade de uso. Cada endpoint, US$ 0,0151 por hora mais US$ 0,0035 por GB. Com três endpoints e 2 TB por mês:

```bash
python3 -c 'l=730*0.0189; e=3*730*0.0151; g=2000*0.0035; print(f"balanceador {l:.2f} + endpoints {e:.2f} + tráfego {g:.2f} = US$ {l+e+g:.2f}".replace(".", ","))'
```

```text saída
balanceador 13,80 + endpoints 33,07 + tráfego 7,00 = US$ 53,87
```

Parece pouco porque o caro está fora desta conta: os servidores dos firewalls e a **licença** do fabricante.

```ramos
Você precisa dele?
A empresa já paga e sabe operar um firewall de mercado -> Sim
Uma norma exige um produto específico -> Sim
Quer inspeção e não tem preferência -> AWS Network Firewall, sem servidor para cuidar
Quer proteger um site -> WAF
Ferramenta de detecção que só observa -> Espelhamento de tráfego (Traffic Mirroring)
```

> [!nao] O embrulho ocupa espaço
>
> O pacote ganha 68 bytes. O GWLB aceita pacotes de até 8.500 bytes, então a placa do firewall precisa aceitar 8.568. Se ela estiver em 1.500, os pacotes grandes somem, e só os grandes.

> [!atencao] Ele fica no caminho de todos
>
> Uma atualização de versão em todos os firewalls ao mesmo tempo é uma parada geral. Atualize um por vez, com desligamento suave, e confira cada um antes do próximo.
