> [!definicao]
>
> Há dois jeitos de ter um ElastiCache. No **Serverless**, você dá um nome e recebe um endereço: não escolhe máquina, e a capacidade sobe e desce com o uso. No **cluster com nós**, você escolhe o tamanho das máquinas, em quantas **partes** (*shards*) dividir os dados e quantas cópias cada parte tem.

> [!analogia] O salão com parede móvel
>
> Uma festa pode ser num **salão com parede móvel**: chegou mais gente, a parede anda, e você paga pelo espaço usado. Ou em **salas fixas** alugadas: sai mais barato para quem já sabe o número de convidados, mas é você quem decide quantas salas e quem senta em qual. E a família que quer conversar precisa ficar na **mesma** sala.

```animacao
salao-com-parede-movel-aws
```

## Os dois, lado a lado

| | Serverless | Com nós |
|---|---|---|
| Você escolhe | o nome e o limite de gasto | tipo de máquina, partes e réplicas |
| Pronto em | menos de um minuto | alguns minutos |
| Crescer | sozinho | você pede, ou programa o ajuste |
| Cobra | memória usada e trabalho feito | hora de cada nó, usado ou não |
| Parado | paga um mínimo de memória | paga igual |
| Conexão | sempre cifrada | cifrada, se você ligar |
| Modo cluster | sempre | você decide |
| [Durabilidade](/conceitos/amazon-memorydb) | não | sim, com Valkey 9 |

O trabalho do Serverless é medido em **ECPU**. Um `GET` ou `SET` de até 1 KB gasta uma. De 5 KB, cinco.

O mínimo cobrado de memória é de **100 MB** com Valkey, e de **1 GB** com Redis OSS ou Memcached. Para um site pequeno, essa linha decide: fique com o Valkey. Os preços estão na [página oficial](https://aws.amazon.com/elasticache/pricing/).

```bash
aws elasticache create-serverless-cache \
  --serverless-cache-name quitanda-cache --engine valkey \
  --cache-usage-limits 'DataStorage={Maximum=2,Unit=GB},ECPUPerSecond={Maximum=5000}' \
  --subnet-ids subnet-privada-a subnet-privada-b \
  --security-group-ids sg-do-cache
```

O `cache-usage-limits` é o teto. Sem ele, um laço infinito no programa vira conta. O comando é para a sua conta: o emulador que usamos não imita essa parte.

## Modo cluster: cada chave tem o seu lugar

Sem o modo cluster, há **uma** parte com todos os dados e até cinco réplicas. A gravação não passa do que uma máquina aguenta.

Com ele, os dados se dividem em até **500 partes** (a cota inicial é de 90 nós por cluster). O lugar de cada chave vem de uma conta sobre o nome, que dá um número de 0 a 16383, o **slot**:

```py slots.py
import binascii

def slot(chave):
    a = chave.find("{"); b = chave.find("}", a + 1)
    if a >= 0 and b > a + 1:
        chave = chave[a + 1:b]                   # só o que está entre chaves conta
    return binascii.crc_hqx(chave.encode(), 0) % 16384

def parte(s, partes=3):
    return s * partes // 16384 + 1

for c in ["carrinho:ana", "pontos:ana", "carrinho:{ana}", "pontos:{ana}", "carrinho:{bento}"]:
    print(f"{c:18} slot {slot(c):5}  parte {parte(slot(c))} de 3")
```

O resultado:

```text saída
carrinho:ana       slot 11209  parte 3 de 3
pontos:ana         slot 15370  parte 3 de 3
carrinho:{ana}     slot 14585  parte 3 de 3
pontos:{ana}       slot 14585  parte 3 de 3
carrinho:{bento}   slot  8566  parte 2 de 3
```

`carrinho:ana` e `pontos:ana` foram para slots diferentes. Um comando que usa as duas de uma vez é recusado com `CROSSSLOT`, mesmo que por sorte elas caiam na mesma parte.

Com `{ana}` no nome, só esse pedaço entra na conta, e tudo da Ana fica **junto**. Esse pedaço se chama *hash tag*.

O programa precisa de um cliente que **entenda** cluster. No Node.js, `createCluster` no lugar de `createClient`. O cliente comum recebe respostas `MOVED`, "essa chave mora em outro endereço", e não sabe o que fazer com elas.

## Crescer: para cima, para os lados

| Falta | Faça |
|---|---|
| memória, com folga de CPU | mais partes, ou um nó maior |
| leitura | mais réplicas |
| gravação | mais **partes**: réplica não ajuda |
| uma chave só que todos pedem | réplicas, e uma cópia curta na memória do programa |

Acrescentar partes move slots de um lado para o outro com o cluster no ar. Faça longe do horário de pico.

## Qual escolher

```ramos
Como é o seu uso?
Não sei quanto vou usar -> Serverless com Valkey e um teto
Picos altos e horas paradas -> Serverless
Uso parecido o dia todo -> nós, que saem mais baratos
Cabe em uma máquina pequena -> um nó e uma réplica, sem modo cluster
Preciso de durabilidade ou de ajustes finos -> nós, com modo cluster
```

Para comparar, dois nós pequenos ligados o mês todo:

```text a alternativa com nós
dois nós, 730 horas  1.460 horas  US$     71,25
-----------------------------------------------
Total do mês                      US$     71,25
```

> [!atencao] Uma etiqueta para todo mundo
>
> Ao descobrir o `{}`, dá vontade de pôr `{loja}` em todas as chaves e nunca mais ver o erro. Funciona, e joga **todos os dados em uma parte só**. As outras ficam pagas e vazias. Use a etiqueta do menor grupo que precisa andar junto: um cliente, um carrinho.
