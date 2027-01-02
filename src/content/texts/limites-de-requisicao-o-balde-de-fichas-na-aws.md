> [!definicao]
>
> Quase todo limite da AWS funciona igual: um **balde de fichas**. Fichas caem no balde em ritmo constante. Cada chamada tira uma. Com o balde cheio, dá para gastar muitas de uma vez. Vazio, é preciso esperar a próxima. Quem entende esse balde entende dezenas de limites diferentes.

> [!analogia] Os ingressos do parque
>
> A bilheteria libera **dez ingressos por minuto**, e guarda no máximo **cem** na gaveta. De manhã, vazia de gente, a gaveta enche. Chega uma excursão de noventa pessoas: entram todas. Chega outra logo em seguida: dez entram, e o resto espera. Ninguém errou; a gaveta esvaziou.

```animacao
gaveta-de-ingressos-aws
```

## Os dois números

- **Ritmo** (*rate*): quantas fichas entram por segundo. É o que você consegue **sempre**.
- **Capacidade** (*burst*): quantas cabem. É a rajada que você consegue **de vez em quando**.

```py balde.py
class Balde:
    def __init__(self, ritmo, capacidade):
        self.ritmo, self.capacidade, self.fichas, self.antes = ritmo, capacidade, capacidade, 0.0
    def pedir(self, agora):
        self.fichas = min(self.capacidade, self.fichas + (agora - self.antes) * self.ritmo)
        self.antes = agora
        if self.fichas >= 1:
            self.fichas -= 1
            return True
        return False

b = Balde(ritmo=10, capacidade=50)
print(" segundo  pedidos  aceitos  recusados  fichas no fim")
for s, pedidos in enumerate([5, 80, 30, 10, 0, 0, 0, 60]):
    aceitos = sum(b.pedir(s + i / pedidos) for i in range(pedidos))
    print(f"{s:>8}{pedidos:>9}{aceitos:>9}{pedidos - aceitos:>11}{b.fichas:>15.0f}")
```

```text ritmo de 10 por segundo, capacidade de 50
 segundo  pedidos  aceitos  recusados  fichas no fim
       0        5        5          0             49
       1       80       59         21              1
       2       30       10         20              1
       3       10       10          0              0
       4        0        0          0              0
       5        0        0          0              0
       6        0        0          0              0
       7       60       40         20              1
```

No segundo 1, 59 dos 80 pedidos passaram. No segundo 2, com 30, a maioria foi recusada, e o pedido era **menor**. Quem olha só o gráfico por minuto não entende o porquê.

## Onde esse balde aparece

| Lugar | Ritmo | Capacidade |
|---|---|---|
| API Gateway | chamadas por segundo | rajada |
| API do EC2 | por tipo de ação | por tipo de ação |
| Instâncias T (t3, t4g) | créditos de processador por hora | um dia de créditos |
| Discos gp2, e a vazão de vários outros | operações por GB | um saldo para picos |
| WAF e limites por cliente | por janela | |

O mais traiçoeiro é o da instância T: a máquina é rápida por horas, o crédito acaba, e ela fica lenta **sem erro nenhum**. Veja [créditos de CPU](/conceitos/instancias-com-credito-de-cpu-t3-e-t4g-no-ec2).

## Recusaram. E agora?

```ramos
Quem está gastando as fichas?
Um laço seu, que lista recursos sem parar -> guarde a resposta, e pergunte menos
Cinquenta máquinas fazendo a mesma pergunta -> uma pergunta, e as outras leem dela
Uma ferramenta de monitoramento de terceiros -> reduza a frequência dela
Uso real, que cresceu -> peça aumento de cota
```

O limite das APIs de controle, como as do EC2, é **por conta e região**. Um script de relatório pode, sozinho, impedir o Auto Scaling de ligar máquinas. É mais um motivo para separar contas.

## Reserve antes de bater

Se você sabe que o limite é 100 por segundo, e manda 1.000 trabalhos, não mande todos e conte com as tentativas. Ponha **o seu** balde na saída, com 90. Ninguém é recusado, e o trabalho termina antes, porque nada é jogado fora.

## Criar o seu limite

Para limitar os seus clientes, o balde precisa ser comum a todas as cópias da API: um contador no Valkey, com a conta feita lá dentro de uma vez só. O código pronto está em [planos, limites e cobrança](/conceitos/saas-na-aws-planos-limites-e-cobranca).

Devolva sempre o tempo de espera:

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 2
```

> [!atencao] A média esconde a recusa
>
> "Usamos 40 por segundo, e o limite é 100." Essa é a média do minuto. Dentro dele houve um segundo com 2.400 chamadas e outros 59 quietos. Alarme no **número de recusas**, e não na média do uso.
