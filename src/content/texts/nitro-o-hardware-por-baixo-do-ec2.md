> [!definicao]
>
> Quando você aluga uma máquina no EC2, aluga um **pedaço** de um computador grande. Alguém precisa dividir esse computador, entregar rede e disco a cada pedaço e impedir que um veja o outro. Na AWS, esse alguém é o **Nitro**: um conjunto de placas, um chip de segurança e um programa pequeno.

> [!analogia] O restaurante e os bastidores
>
> No restaurante antigo, o cozinheiro também atendia o telefone, recebia o fornecedor e varria o chão. Sobrava metade do dia para cozinhar. No novo, há uma **pessoa para cada bastidor**, em outra sala. O cozinheiro só cozinha, e nem encontra o fornecedor.

```animacao
cozinheiro-e-bastidores-aws
```

## Como era

Até meados da década passada, o EC2 usava um programa chamado Xen. Ele dividia o computador e mantinha uma máquina privilegiada ao lado das dos clientes. Essa máquina fazia a rede e o disco de **todos**, gastando o mesmo processador que você pagava. Dois efeitos: parte da força sumia, e o tempo de resposta oscilava conforme o movimento dos vizinhos.

## As peças do Nitro

```arvore
computador-fisico/
├── placa-nitro-de-rede/ # a VPC, as regras de firewall, a criptografia
├── placa-nitro-de-disco/ # conversa com o EBS pela rede, cifrando
├── placa-nitro-de-disco-local/ # os discos NVMe da própria máquina
├── placa-controladora/ # liga, desliga, mede; fala com a AWS
├── chip-de-seguranca/ # impede trocar os programas internos da placa-mãe
└── hipervisor-nitro/ # só divide processador e memória
```

Do ponto de vista da sua máquina, o EBS aparece como um **disco NVMe comum**. Por trás, uma placa transforma cada leitura em conversa de rede. O Linux não sabe.

## O que isso muda para você

| Efeito | Por quê |
|---|---|
| Quase todo o processador é seu | os bastidores saíram dele |
| Resposta mais constante | o vizinho não disputa a sua rede no mesmo chip |
| Existe instância **metal**, sem virtualização | as placas já fazem o isolamento |
| Dados cifrados entre instâncias, em muitos tipos | a placa cifra sem gastar o processador |
| Ninguém entra na máquina física | não há um login de operador |

O último ponto é de projeto: segundo a AWS, não existe acesso interativo ao computador físico. A manutenção usa comandos limitados e registrados.

## Veja no seu tipo de instância

O catálogo diz qual hipervisor cada tipo usa:

```bash
aws ec2 describe-instance-types --instance-types t2.micro t3.micro m7g.large m7g.metal \
  --query 'sort_by(InstanceTypes,&InstanceType)[].{tipo:InstanceType,hipervisor:Hypervisor,metal:BareMetal,ebs:EbsInfo.NvmeSupport}' --output table
```

```text saída do catálogo, em um emulador local
-----------------------------------------------------
|               DescribeInstanceTypes               |
+-------------+--------------+--------+-------------+
|     ebs     | hipervisor   | metal  |    tipo     |
+-------------+--------------+--------+-------------+
|  required   |  nitro       |  False |  m7g.large  |
|  required   |  None        |  True  |  m7g.metal  |
|  unsupported|  xen         |  False |  t2.micro   |
|  required   |  nitro       |  False |  t3.micro   |
+-------------+--------------+--------+-------------+
```

O `t2` é do tempo do Xen. Os demais são Nitro, e o metal não tem hipervisor nenhum.

## A consequência que aparece no trabalho

Ao mudar uma máquina antiga para um tipo Nitro, duas coisas quebram:

```ramos
A máquina não volta depois da troca?
Trava ao ligar -> faltam os programas de NVMe e de rede (ENA) na imagem; instale antes de trocar
Liga, mas um disco sumiu -> `/dev/xvdf` virou `/dev/nvme1n1`; monte pelo UUID, e não pelo nome
A placa de rede mudou de nome -> ajuste a configuração de rede do sistema
```

A ordem dos discos NVMe também **não é garantida** entre uma partida e outra. Montar pelo UUID resolve os dois casos.

## Gerações

As famílias novas usam a sexta geração das placas. É ela que permite instâncias de rede com centenas de gigabits por segundo. Algumas famílias lançadas em 2026 trazem ainda um isolador com **prova matemática**: em vez de só testar que uma máquina não alcança a outra, a AWS demonstra por lógica que o código não permite.

## Preciso saber disso?

Para usar o EC2, não. Ajuda em três horas: ao escolher entre um tipo antigo e um novo, ao trocar de tipo sem susto, e ao responder à pergunta do auditor sobre quem da AWS consegue ver a sua memória.

> [!atencao] O tipo antigo parece mais barato
>
> Um `t2` ou `m4` pode ter preço de lista parecido com o do sucessor, e entrega menos por hora. Compare pelo trabalho feito: rode o mesmo teste nos dois e divida o preço pelo resultado. Máquina que está parada no tempo desde 2016 costuma ser a economia mais rápida da conta.
