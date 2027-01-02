> [!definicao]
>
> Um sistema na nuvem guarda o mesmo dado em vários lugares. Isso evita a perda, e cria duas dúvidas. Duas cópias discordam: **qual vale**? Duas mudanças aconteceram quase juntas: **qual veio antes**? Quórum responde à primeira. Relógio, com cuidado, responde à segunda.

> [!analogia] O grupo da família
>
> Você avisa no grupo que o almoço mudou para as 13h. Três já leram, dois estão no metrô. Quem perguntar a **uma** pessoa pode ouvir "12h". Quem perguntar a **três de cinco**, depois de você ter avisado três, vai achar alguém que sabe. E "quem avisou por último?" só tem resposta se os relógios concordarem.

```animacao
grupo-da-familia-aws
```

## A conta do quórum

Com **N** cópias, grave em **W** e leia de **R**. Se `W + R > N`, os dois grupos sempre têm alguém em comum. Veja medindo:

```py sobra.py
import random
random.seed(3)

def atrasadas(n, w, r, vezes=20000):
    ruins = 0
    for _ in range(vezes):
        novas = set(random.sample(range(n), w))        # quem já recebeu a mudança
        lidas = random.sample(range(n), r)             # a quem eu pergunto
        ruins += not any(x in novas for x in lidas)
    return 100 * ruins / vezes

print(f"{'cópias':>7}{'grava':>7}{'lê':>4}{'W+R>N':>8}{'respostas velhas':>19}")
for n, w, r in ((3, 2, 1), (3, 2, 2), (5, 3, 1), (5, 3, 3), (6, 4, 3)):
    print(f"{n:>7}{w:>7}{r:>4}{'sim' if w + r > n else 'não':>8}{atrasadas(n, w, r):>17.1f} %")
```

```text leitura feita logo depois da gravação, simulada
 cópias  grava  lê   W+R>N   respostas velhas
      3      2   1     não             33.1 %
      3      2   2     sim              0.0 %
      5      3   1     não             39.9 %
      5      3   3     sim              0.0 %
      6      4   3     sim              0.0 %
```

Ler de mais gente custa mais e demora mais. Por isso os serviços oferecem as duas formas, e você escolhe.

## Como cada serviço responde

| Serviço | Leitura comum | Leitura certa |
|---|---|---|
| S3 | já é a certa | sempre: depois de gravar, todos leem o novo |
| DynamoDB | pode vir atrasada | `ConsistentRead`, pelo dobro do preço |
| Índice secundário global (GSI) | pode vir atrasada | não existe |
| Réplica do RDS | atrasada, de milésimos a minutos | leia da principal |
| IAM | mudança leva segundos para chegar a todos | não existe: espere |

A última linha derruba muito script: ele cria o papel, usa em seguida e recebe "papel não existe". A solução é esperar e tentar de novo.

## Quando a leitura velha importa

```ramos
O que acontece se a resposta tiver um segundo de atraso?
Número de curtidas, lista de produtos -> nada; use a comum
A pessoa salvou e a tela recarrega sem a mudança -> ela salva de novo; leia forte logo após gravar
Saldo antes de pagar -> erro grave; nem leia antes: grave com condição
```

O terceiro caso não se resolve com leitura forte. Entre ler e gravar, outra pessoa grava. Use uma **escrita condicional**: "desconte, se ainda houver saldo".

## O problema dos relógios

Cada computador tem um relógio de cristal, que adianta ou atrasa. Dois servidores acertados por rede comum discordam em milésimos. Nesse tempo cabem muitas gravações:

```py relogios.py
import random
random.seed(5)

def trocadas(erro_ms, intervalo_ms=1.0, vezes=50000):
    """A acontece antes de B, em máquinas diferentes. Quantas vezes a hora anotada diz o contrário?"""
    ruins = 0
    for _ in range(vezes):
        a = 0 + random.uniform(-erro_ms, erro_ms)
        b = intervalo_ms + random.uniform(-erro_ms, erro_ms)
        ruins += b < a
    return 100 * ruins / vezes

for nome, erro in (("erro de 10 ms", 10), ("erro de 1 ms", 1), ("erro de 0,05 ms", 0.05)):
    print(f"{nome:<17} ordem trocada em {trocadas(erro):>5.1f} % dos pares separados por 1 ms")
```

O resultado:

```text saída
erro de 10 ms     ordem trocada em  45.5 % dos pares separados por 1 ms
erro de 1 ms      ordem trocada em  12.6 % dos pares separados por 1 ms
erro de 0,05 ms   ordem trocada em   0.0 % dos pares separados por 1 ms
```

Com "vale a última gravação", cada ordem trocada é uma mudança **perdida**, sem erro nenhum.

## A hora com margem de erro

O **Amazon Time Sync** entrega a hora a toda instância, sem custo, no endereço `169.254.169.123`. Em muitos tipos, ela tem precisão de microssegundos. E há uma biblioteca aberta, a **ClockBound**, que muda a pergunta. Em vez de "que horas são?", ela responde "**entre** tal e tal hora".

Com esse intervalo, um banco pode ter certeza: espera a margem passar, e só então confirma. É a ideia por trás de bancos espalhados por regiões, como o [Aurora DSQL](/conceitos/aurora-dsql). Quanto menor a margem, menor a espera.

## Sem relógio também dá

- **Número de versão**: "altere, se ainda for a versão 7".
- **Um só lugar decide a ordem**: uma partição, uma fila FIFO, uma linha no banco.
- **Mudança que não depende de ordem**: somar 1 dá o mesmo total em qualquer sequência.

Prefira estas. A hora da máquina serve para mostrar a uma pessoa, e não para decidir quem ganha.

> [!atencao] O teste nunca mostra o atraso
>
> No seu computador há uma cópia só, e toda leitura é a mais nova. Em produção, a réplica atrasa justamente na hora de mais gravação. Force no teste: leia de uma réplica com dois segundos de atraso e veja quais telas mentem.
