> [!definicao]
>
> Uma tabela do DynamoDB parece uma coisa só. Por dentro, ela é cortada em **partições**, cada uma em computadores diferentes. É isso que a deixa crescer sem fim, e é isso que explica por que uma tabela com capacidade sobrando ainda recusa chamadas.

> [!analogia] O guarda-volumes do estádio
>
> Mil armários atendem bem, se as pessoas se **espalham**. O porteiro sorteia o armário pelo número do ingresso. Mas, se todos quiserem o **mesmo** armário, a fila dá a volta no quarteirão, com 999 vazios ao lado. Abrir mais armários não ajuda essa fila.

```animacao
armarios-do-estadio-aws
```

## Da chave à gaveta

**O caminho de uma leitura**

```fluxo
Chave | `cliente#31`
Conta | uma função embaralha e devolve um número enorme
Mapa | cada partição cuida de uma faixa de números
Partição | dentro dela, os itens ficam em ordem da chave de ordenação
Resposta | três computadores têm a mesma gaveta
```

Chaves parecidas caem longe umas das outras. Por isso não existe "me dê os clientes de A a C": a ordem foi destruída de propósito. A ordem só existe **dentro** de uma mesma chave de partição.

## Os limites de uma gaveta

| | Por partição |
|---|---|
| Leituras fortes de até 4 KB | 3.000 por segundo |
| Gravações de até 1 KB | 1.000 por segundo |
| Espaço | por volta de 10 GB |

Um item de 20 KB gasta 20 unidades para gravar. Cinquenta gravações dele por segundo já enchem a gaveta.

## Veja o espalhamento

```py particoes.py
import hashlib
from collections import Counter

def particao(chave, quantas=8):
    numero = int.from_bytes(hashlib.md5(chave.encode()).digest()[:8], "big")
    return numero * quantas >> 64                  # a faixa em que o número cai

def mostrar(nome, chaves):
    c = Counter(map(particao, chaves))
    maior = max(c.values())
    print(f"{nome:<26}", " ".join(f"{c[i]:>5}" for i in range(8)), f"| a mais cheia: {maior} gravações/s",
          "-> RECUSA" if maior > 1000 else "")

N = 4000                                            # gravações em um segundo
mostrar("chave = cliente", [f"cliente#{i}" for i in range(N)])
mostrar("chave = data de hoje", ["2027-01-15"] * N)
mostrar("data + sorteio de 0 a 9", [f"2027-01-15#{i % 10}" for i in range(N)])
mostrar("data + sorteio de 0 a 99", [f"2027-01-15#{i % 100}" for i in range(N)])
```

```text 4.000 gravações, 8 partições; a conta real do DynamoDB não é pública
chave = cliente              469   509   500   522   517   494   466   523 | a mais cheia: 523 gravações/s 
chave = data de hoje           0  4000     0     0     0     0     0     0 | a mais cheia: 4000 gravações/s -> RECUSA
data + sorteio de 0 a 9     2400   400     0     0   800     0   400     0 | a mais cheia: 2400 gravações/s -> RECUSA
data + sorteio de 0 a 99     600   360   400   680   440   440   520   560 | a mais cheia: 680 gravações/s 
```

Com "data" como chave, tudo vai para uma gaveta. O sorteio de dez ajuda, e pode ainda juntar várias no mesmo lugar por azar. Com cem, o espalhamento melhora, e ler o dia inteiro passa a exigir cem consultas. Os detalhes estão em [partição quente](/conceitos/particao-quente-e-como-espalhar-no-dynamodb).

## O que o DynamoDB faz sozinho

- **Empresta capacidade.** No modo provisionado, a gaveta que precisa usa a sobra das outras, até o limite dela.
- **Divide a gaveta quente.** Com calor constante por alguns minutos, ela vira duas, e cada uma tem o próprio limite. Um item muito pedido pode acabar sozinho em uma.
- **Nunca junta de volta.** As partições criadas ficam.

A divisão leva **minutos**. Uma promoção que começa às 20h em ponto chega antes dela. Para um pico com hora marcada, existe o **aquecimento** (*warm throughput*), que prepara a tabela antes.

## Três cópias, e uma manda

Cada partição tem três réplicas, em zonas diferentes. Uma é a **líder**. A gravação é aceita quando a maioria anotou. Por isso:

- leitura **forte** vai à líder, e custa o dobro;
- leitura **comum** vai a qualquer uma, e pode estar alguns milésimos atrasada.

## Diagnóstico

```ramos
Recusa com capacidade sobrando?
Uma chave aparece muito mais que as outras -> confirme com o CloudWatch Contributor Insights; espalhe a chave
O calor anda: cada hora uma chave nova -> a chave é o tempo; ponha outra coisa na frente
Itens enormes -> guarde o corpo no S3, e só o endereço na tabela
O índice é que recusa -> o GSI tem partições próprias, e pode ser ele o gargalo
```

> [!atencao] Um índice lento trava a tabela
>
> Se o índice não dá conta de gravar, a **tabela principal** também começa a recusar. Um índice com a chave "situação", que só tem três valores, é uma partição quente com outro nome.
