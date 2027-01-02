> [!definicao]
>
> Na rede, uma chamada falha de vez em quando sem motivo grave. **Retry** é tentar de novo. **Backoff** é esperar cada vez mais. **Jitter** é sortear um pouco dessa espera. Os três juntos parecem detalhe, e são a diferença entre um soluço e uma queda de horas.

> [!analogia] A porta do banco
>
> Dez mil pessoas esperam o banco abrir. A porta emperra. Se todas empurram ao mesmo tempo, ninguém entra. Se combinam "tentamos em um minuto", daqui a um minuto empurram **todas juntas** de novo. Se cada uma sorteia um minuto diferente na próxima hora, a porta dá conta.

```animacao
porta-do-banco-aws
```

## A mesma multidão, três comportamentos

Simulação: 500 clientes querem o mesmo serviço, que atende 20 por vez a cada décimo de segundo. Quem não é atendido volta mais tarde.

```py multidao.py
import heapq, random, statistics

def simular(espera, clientes=500, cabem=20, passo=0.1):
    random.seed(1)
    fila = [(0.0, i, 0) for i in range(clientes)]
    heapq.heapify(fila)
    uso, chamadas, fim = {}, 0, []
    while fila:
        t, i, n = heapq.heappop(fila)
        chamadas += 1
        janela = int(t / passo)
        if uso.get(janela, 0) < cabem:
            uso[janela] = uso.get(janela, 0) + 1
            fim.append(t)
        else:
            heapq.heappush(fila, (t + espera(n), i, n + 1))
    return chamadas, max(fim), statistics.median(fim)

BASE, TETO = 0.1, 10
modos = {
    "sempre 0,1 s": lambda n: BASE,
    "dobrando": lambda n: min(TETO, BASE * 2 ** n),
    "dobrando e sorteando": lambda n: random.uniform(0, min(TETO, BASE * 2 ** n)),
}
print(f"{'espera':<22}{'chamadas':>9}{'último termina':>16}{'metade em':>11}")
for nome, f in modos.items():
    c, u, m = simular(f)
    print(f"{nome:<22}{c:>9}{u:>14.1f} s{m:>9.1f} s")
```

```text simulação
espera                 chamadas  último termina  metade em
sempre 0,1 s               6880           2.5 s      1.3 s
dobrando                   6500         182.7 s     62.7 s
dobrando e sorteando       2667           6.4 s      1.2 s
```

Esperar sempre o mesmo tempo mantém a multidão grudada: milhares de chamadas perdidas, contra um serviço que já estava sofrendo. Só dobrar também não separa ninguém, porque todos dobram **iguais**. O sorteio espalha, com menos da metade das chamadas.

Repare que a primeira linha terminou antes. Nesta simulação, recusar não custa nada ao serviço. Na vida real, cada recusa gasta processador e conexão, e são quatro mil a mais bem na hora em que ele está caindo.

## A fórmula

**A espera da tentativa n**

```fluxo
Dobra | base × 2 elevado a n
Teto | nunca mais que o máximo, como 20 segundos
Sorteio | um número qualquer entre zero e esse valor
```

Os SDKs da AWS já fazem isso. Não escreva outro laço por fora deles.

## A multiplicação escondida

Cinco camadas, cada uma tentando três vezes. Uma falha no banco, lá embaixo:

```py camadas.py
for camadas in range(1, 6):
    print(f"{camadas} camada(s) tentando 3 vezes: o banco recebe até {3 ** camadas:>3} chamadas por clique")
```

O resultado:

```text saída
1 camada(s) tentando 3 vezes: o banco recebe até   3 chamadas por clique
2 camada(s) tentando 3 vezes: o banco recebe até   9 chamadas por clique
3 camada(s) tentando 3 vezes: o banco recebe até  27 chamadas por clique
4 camada(s) tentando 3 vezes: o banco recebe até  81 chamadas por clique
5 camada(s) tentando 3 vezes: o banco recebe até 243 chamadas por clique
```

O banco lento recebe 243 vezes o trabalho, e para de vez. **Escolha uma camada** para tentar de novo, em geral a mais próxima de quem chama. As outras falham depressa e passam o erro adiante.

## O orçamento de tentativas

Mesmo com sorteio, se **tudo** falha, tentar de novo dobra ou triplica a carga. O freio: cada chamada que dá certo põe um pouco de ficha em um balde; cada nova tentativa gasta uma. Balde vazio, ninguém tenta. Numa falha isolada, há fichas. Numa queda geral, elas acabam em segundos, e o serviço recebe só a carga normal.

O modo `standard` dos SDKs da AWS traz esse balde pronto.

## Quando tentar de novo

| Resposta | De novo? |
|---|---|
| 500, 502, 503, 504 | sim |
| 429, `ThrottlingException` | sim, com mais espera |
| Tempo esgotado | só se repetir não fizer mal |
| 400, 403, 404 | não: vai dar o mesmo |
| 409, conflito | leia de novo, decida, e então tente |

"Tempo esgotado" não quer dizer que falhou. O pagamento pode ter sido feito, e só a resposta se perdeu. Mande um **número único** do pedido, para o outro lado reconhecer a repetição.

## Tempo máximo antes de tudo

Sem um tempo máximo, não existe nova tentativa: a primeira ainda está esperando. Escolha olhando os números: se 99,9% das respostas chegam em 300 ms, desista com folga acima disso, e não em 30 segundos. Muitos clientes HTTP vêm **sem** limite de fábrica.

> [!atencao] A tarefa agendada também é multidão
>
> Mil máquinas com um agendamento "a cada hora, no minuto zero" são a porta do banco, 24 vezes por dia. Sorteie o minuto de cada uma. E sorteie sempre o **mesmo** para a mesma máquina: assim, um problema que se repete às 14h17 tem dono.
