> [!definicao]
>
> Em **25 de novembro de 2020**, o **Kinesis**, que recebe fluxos de dados, falhou por cerca de dezessete horas na Virgínia (us-east-1). O que o derrubou foi uma **ampliação**: mais servidores. Com ele caíram serviços que o usam por dentro, como o Cognito e o CloudWatch. Os fatos abaixo são do comunicado oficial.

> [!analogia] A mesa em que todos brindam
>
> Em um jantar de cinco, cada um brinda com quatro. São dez brindes. Chegam mais pessoas, e a regra continua: **todos brindam com todos**. Com trinta, cada um ergue o copo vinte e nove vezes. Uma hora alguém não tem mais **braço**. E como a regra é a mesma para todos, o braço de todos acaba **na mesma rodada**.

```animacao
mesa-do-brinde-aws
```

## Como ele era por dentro

- **Servidores de trás**: guardam e processam os dados, divididos em grupos isolados, as células.
- **Servidores da frente**: conferem quem é você e mandam o pedido ao grupo certo. Para isso, cada um guarda na memória um **mapa**.

Para manter o mapa em dia, cada servidor da frente conversava com **todos** os outros da frente, e abria uma **thread** do sistema operacional para cada um. Uma thread é uma linha de trabalho; o sistema tem um limite delas.

## A linha do tempo

| Pacífico | Brasília | Fato |
|---|---|---|
| 2h44 | 7h44 | começa a entrar a capacidade nova, até 3h47 |
| 5h15 | 10h15 | primeiros alarmes de erro |
| 7h51 | 12h51 | restam alguns suspeitos; todos exigem reiniciar a frota da frente |
| 9h39 | 14h39 | causa confirmada: limite de threads |
| 10h07 | 15h07 | os primeiros servidores voltam a atender |
| 12h | 17h | os erros passam a cair de forma constante |
| 22h23 | 3h23 do dia 26 | tudo normal |

## A conta que ninguém vigiava

O número de threads por servidor cresce junto com a frota. Os valores aqui são inventados, porque a AWS não publicou os dela:

```py threads.py
limite = 8_000           # quantas threads o sistema operacional deixa abrir (inventado)
outras = 700             # as que o servidor usa para trabalhar (inventado)

print("servidores   threads em cada um   uso do limite")
for frota in (3_000, 5_000, 7_000, 7_200, 7_400):
    t = frota - 1 + outras
    print(f"{frota:>10,}   {t:>18,}   {t / limite:>12.0%}   {'passou em TODOS' if t > limite else ''}".replace(",", "."))
```

O resultado:

```text saída
servidores   threads em cada um   uso do limite
     3.000                3.699            46%   
     5.000                5.699            71%   
     7.000                7.699            96%   
     7.200                7.899            99%   
     7.400                8.099           101%   passou em TODOS
```

Dois detalhes cruéis. O último passo foi de **200** servidores em 7.200, uma ampliação pequena. E não quebra um só: todos têm o mesmo número de colegas, e por isso passam do limite **juntos**.

Com as threads esgotadas, o mapa não era montado até o fim. O servidor ficava de pé, com um mapa inútil, sem saber para onde mandar os pedidos.

## Por que a volta foi tão lenta

Ao ligar, um servidor precisa montar o mapa, e isso disputa recursos com atender clientes. Se muitos ligassem de uma vez, ficariam lentos, seriam julgados doentes e sairiam de novo. A frota tinha **muitos milhares** de servidores, e a AWS só podia acrescentar **algumas centenas por hora**.

A equipe também quase errou o diagnóstico: o principal suspeito era a **memória**. Agir antes de confirmar teria custado o dobro do tempo, com duas voltas completas.

## Quem caiu junto

**O dado opcional que derrubou o login**

```fluxo
Cognito, o serviço de login | manda estatísticas de uso ao Kinesis
O Kinesis para | era para ser sem importância: fica em uma reserva local
A reserva enche | um defeito antigo faz o servidor ESPERAR por ela
O servidor de login para de responder | pessoas não entram em aplicativos que nunca usaram Kinesis
```

A **Lambda** sofreu algo parecido. Cada execução publica métricas no CloudWatch, que usa o Kinesis. As métricas se acumularam na memória das máquinas até faltar memória para as funções. O **CloudWatch** deixou alarmes em `INSUFFICIENT_DATA`, e o crescimento automático que depende dele atrasou.

A lição cabe em uma frase: **dado opcional não pode fazer ninguém esperar**. Veja os dois jeitos:

```py reserva.py
import queue

def atende(descarta):
    reserva = queue.Queue(200)                     # o destino das métricas caiu: ninguém esvazia
    perdidas = 0
    for pedido in range(1000):
        try:
            if descarta: reserva.put_nowait(pedido)
            else: reserva.put(pedido, timeout=1)   # 1 s para não esperar a vida toda aqui
        except queue.Full:
            if not descarta:
                return f"o servidor travou no pedido {pedido}"
            perdidas += 1                          # joga a métrica fora e segue
    return f"1000 pessoas atendidas, {perdidas} métricas perdidas"

print("espera espaço:", atende(descarta=False))
print("descarta:     ", atende(descarta=True))
```

O resultado:

```text saída
espera espaço: o servidor travou no pedido 200
descarta:      1000 pessoas atendidas, 800 métricas perdidas
```

## O que a AWS mudou

1. Servidores **maiores**, portanto em menor número, portanto com menos threads cada.
2. **Alarme** para o consumo de threads, e um limite maior depois de testado.
3. O mapa foi para uma frota própria, para ligar mais depressa.
4. Divisão da frente em **células**, para que ela opere sempre em um tamanho já testado.
5. O Cognito aguenta o Kinesis fora do ar sem encher a reserva.
6. O CloudWatch guarda **três horas** de métricas por conta própria.

## Traga para o seu tamanho

```ramos
O que cresce junto com o número de cópias?
Conexões com o banco -> cópias vezes o pool; faça a conta antes de escalar
Assinantes de um tópico -> cada cópia nova recebe tudo
Arquivos e sockets abertos -> limite do sistema; crie um alarme
Cache que cada cópia monta ao ligar -> todas ligando juntas derrubam a origem
```

O primeiro é o seu Kinesis: dobrar as tasks na promoção e [esgotar o banco](/conceitos/disco-cheio-e-banco-sem-conexao-na-aws).

> [!atencao] O limite sem alarme
>
> Ninguém é pego por um limite que aparece em um gráfico. Faça uma lista dos limites que **não** aparecem: threads, arquivos abertos, IPs livres na sub-rede, cotas da conta. Ponha um aviso em 80% em cada um. Essa lista costuma ser mais útil do que mais um alarme de CPU.
