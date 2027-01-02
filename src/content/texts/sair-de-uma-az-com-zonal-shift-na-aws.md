> [!definicao]
>
> O **zonal shift** tira o tráfego de **uma zona de disponibilidade** por um período, com um comando. Ele faz parte do **Amazon Application Recovery Controller** (ARC). Você usa primeiro e investiga depois.

> [!analogia] A entrada alagada
>
> O shopping tem três entradas. Uma começou a alagar: ainda dá para passar, molhando o pé. O segurança não espera o encanador. Põe um **cone**, manda o pessoal pelas outras duas e escreve na placa "volta às 18h". Se o problema sumir antes, tira o cone. Ninguém precisou saber **por que** alagou para parar de molhar os clientes.

```animacao
entrada-alagada-aws
```

## A falha cinzenta

Quando uma zona apaga de vez, as checagens de saúde percebem. O caso difícil é outro: a zona funciona **mais ou menos**. Um em cada vinte pedidos falha, ou demora o triplo. A checagem passa, o painel geral mostra 98% de sucesso, e um terço dos clientes sofre.

```py cinzenta.py
import random
random.seed(3)

ZONAS = {"zona a": 0.001, "zona b": 0.06, "zona c": 0.001}     # chance de erro em cada uma

def dia(zonas, pedidos=60000):
    erros = {z: 0 for z in zonas}; total = {z: 0 for z in zonas}
    for _ in range(pedidos):
        z = random.choice(list(zonas)); total[z] += 1
        erros[z] += random.random() < zonas[z]
    return erros, total

e, t = dia(ZONAS)
print(f"média geral de erro: {100 * sum(e.values()) / sum(t.values()):.1f}%")
for z in ZONAS: print(f"  {z}: {100 * e[z] / t[z]:.1f}%")
e, t = dia({z: p for z, p in ZONAS.items() if z != "zona b"})
print(f"depois de sair da zona b: {100 * sum(e.values()) / sum(t.values()):.1f}%")
```

```text simulação
média geral de erro: 2.2%
  zona a: 0.1%
  zona b: 6.4%
  zona c: 0.1%
depois de sair da zona b: 0.1%
```

A média geral esconde a culpada. Separado **por zona**, o problema salta. Por isso os alarmes do balanceador devem usar a dimensão `AvailabilityZone`, e não só o total.

## O que aceita

- [Application Load Balancer](/conceitos/application-load-balancer-alb) e Network Load Balancer;
- [Auto Scaling groups](/conceitos/launch-template-no-auto-scaling);
- clusters do EKS, para o tráfego entre pods.

Cada um precisa ser **ligado antes**, uma vez:

```bash
aws elbv2 modify-load-balancer-attributes \
  --load-balancer-arn arn:aws:elasticloadbalancing:sa-east-1:123456789012:loadbalancer/app/site/0123456789abcdef \
  --attributes Key=zonal_shift.config.enabled,Value=true

aws autoscaling update-auto-scaling-group --auto-scaling-group-name quitanda-site \
  --availability-zone-impairment-policy ZonalShiftEnabled=true,ImpairedZoneHealthCheckBehavior=IgnoreUnhealthy
```

`IgnoreUnhealthy` diz ao grupo para **não** ficar trocando servidores dentro da zona doente. Ele cria os novos nas outras.

## O desvio

```bash
aws arc-zonal-shift start-zonal-shift \
  --resource-identifier arn:aws:elasticloadbalancing:sa-east-1:123456789012:loadbalancer/app/site/0123456789abcdef \
  --away-from sae1-az2 --expires-in 3h \
  --comment "erros 5xx so na az2, chamado 4821"
```

Repare em `sae1-az2`: é o **identificador** da zona, igual para todas as contas. O nome `sa-east-1b` pode apontar para zonas físicas diferentes em contas diferentes. Veja os seus com `aws ec2 describe-availability-zones --query 'AvailabilityZones[].[ZoneName,ZoneId]'`.

Todo desvio tem prazo, de até **72 horas**, que você pode renovar ou cancelar. Assim ninguém esquece a loja funcionando com duas pernas.

Não há cobrança pelo zonal shift. O comando foi conferido com a definição oficial da API, e não executado: o emulador não tem o ARC.

## A AWS desviando por você

Com o **zonal autoshift**, a AWS olha os próprios sinais internos e desvia quando acha que uma zona está mal. Em troca, ela exige um **ensaio**: cerca de uma vez por semana, tira a sua aplicação de uma zona por uns minutos, para provar que dá certo. Você indica um alarme que interrompe o ensaio e os horários proibidos.

Assuste-se agora, numa terça à tarde, e não no dia da queda.

## Quando ele não ajuda

- **Faltam servidores nas outras zonas.** Três zonas a 80% de uso não viram duas: 240 dividido por 2 dá 120%.
- **Todas as zonas estão doentes para o balanceador.** Nesse caso ele manda para todas mesmo assim, e o desvio não faz efeito.
- **O banco principal mora na zona doente.** O tráfego saiu, e a gravação ainda vai para lá. Some ao roteiro a troca do banco, com `reboot-db-instance --force-failover` no RDS Multi-AZ.

> [!atencao] Primeiro o desvio, depois a autópsia
>
> O reflexo de quem é técnico é descobrir a causa. São quarenta minutos de gráficos com os clientes do lado de fora. O desvio é reversível e leva minutos: se um alarme por zona aponta para uma só, desvie, confirme que os erros caíram e **então** abra a investigação.
