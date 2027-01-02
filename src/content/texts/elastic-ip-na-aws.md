> [!definicao]
>
> **Elastic IP** (EIP) é um endereço IPv4 público reservado para a sua conta. Ele fica com você até ser devolvido, e pode ser passado de um servidor para outro.

> [!analogia] O telefone da quitanda
>
> A Jandira já trocou de aparelho quatro vezes, e o número na placa é o mesmo desde o começo. O número é da **quitanda**, e não do aparelho. Se um quebra, ela põe o chip em outro. Mas a linha cobra todo mês, mesmo com o telefone na gaveta.

```animacao
chip-do-telefone-aws
```

## O problema do endereço que muda

O endereço público comum é emprestado. Parou o servidor e ligou de novo? Vem **outro**. Reiniciar (sem parar) mantém o mesmo. Se um parceiro liberou o seu endereço no firewall dele, a troca corta a conversa.

## Reservar, prender, passar adiante

```bash
EIP=$(aws ec2 allocate-address --query AllocationId --output text \
  --tag-specifications 'ResourceType=elastic-ip,Tags=[{Key=Name,Value=quitanda-parceiros}]')

aws ec2 associate-address --allocation-id $EIP --network-interface-id $ENI > /dev/null

aws ec2 describe-addresses --allocation-ids $EIP \
  --query 'Addresses[0].{Nome:Tags[0].Value,PresoEm:NetworkInterfaceId,EnderecoInterno:PrivateIpAddress}'
```

```json
{
    "Nome": "quitanda-parceiros",
    "PresoEm": "eni-9f297667fb5d4ea02",
    "EnderecoInterno": "10.20.0.14"
}
```

A saída vem de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), e por isso deixei de fora o endereço público, que seria inventado. Para passar a outro servidor, rode `associate-address` de novo com a placa dele. A troca leva segundos.

## Quanto custa

Desde fevereiro de 2024, **todo** IPv4 público tem preço, preso ou solto, reservado ou emprestado. Uma conta comum, sem perceber, tem estes:

```text Conta do mês
Balanceador em 3 zonas    2.190 horas  US$     10,95
NAT em 3 zonas            2.190 horas  US$     10,95
Dois servidores de teste  1.460 horas  US$      7,30
Um Elastic IP esquecido     730 horas  US$      3,65
----------------------------------------------------
Total do mês                           US$     32,85
```

Este comando lista os que estão soltos, cobrando por nada:

```bash
aws ec2 describe-addresses --query 'Addresses[?!AssociationId].Tags[].Value' --output text
```

```text saída
teste-de-marco
```

Achou? `aws ec2 release-address --allocation-id …` devolve. Cuidado: devolvido, ele vai para outra pessoa. Se alguém ainda tem um nome de DNS apontando para ele, os clientes dele passam a chegar num servidor estranho. Apague o registro **antes** do endereço.

## Cinco por região

A sexta reserva responde `AddressLimitExceeded`. A AWS aumenta com um pedido, mas o limite baixo é uma dica: quase ninguém precisa de muitos.

```ramos
Por que você quer um endereço fixo?
"Meu site precisa de um IP" -> Não precisa. Aponte o nome para o balanceador ou o CloudFront
Um parceiro só libera por endereço, e eu chamo -> O Elastic IP do NAT resolve para todos os servidores
Um parceiro só libera por endereço, e ele me chama -> Network Load Balancer, com um por zona
Clientes do mundo todo, com dois endereços para sempre -> Global Accelerator
Servidor de e-mail próprio -> Elastic IP com DNS reverso configurado
```

O **Application Load Balancer não aceita** Elastic IP. Os endereços dele mudam conforme cresce. Sistema que anotou um deles funciona por meses e quebra numa terça-feira qualquer.

## Detalhes que salvam o dia

- **Devolveu sem querer?** Se ninguém pegou ainda, `allocate-address --address` com o número antigo tenta recuperar. Não há garantia.
- **Mudou de conta?** Um EIP pode ser transferido para outra conta da AWS, na mesma região, com `enable-address-transfer` de um lado e `accept-address-transfer` do outro.
- **Tem uma faixa sua, registrada no nome da empresa?** O recurso BYOIP (*bring your own IP*) leva a faixa para a AWS, e esses endereços não entram na cobrança.
- **Proteja o do parceiro.** No Terraform, `prevent_destroy = true` no `aws_eip` impede que uma faxina apague um número que levou semanas para ser liberado.

> [!nao] IPv6 não paga
>
> A cobrança é só do IPv4, que acabou no mundo. Endereços [IPv6](/conceitos/ipv6-e-egress-only-gateway-na-aws) são de graça e nunca mudam enquanto a placa existir.

> [!atencao] Endereço fixo não é disponibilidade
>
> Um EIP num servidor só continua sendo **um servidor só**. Passá-lo a outro na hora do problema funciona, se houver alguém acordado ou um script testado. Um balanceador faz isso sozinho, o dia todo.
