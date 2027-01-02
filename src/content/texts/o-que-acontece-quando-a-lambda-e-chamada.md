> [!definicao]
>
> Você chama uma função, e ela responde. No meio, a AWS confere a permissão, procura um lugar pronto, talvez crie um e entrega o pedido. Conhecer esse caminho explica quase todas as surpresas: partida fria, variável que "lembra", conexão que sobra, trabalho que some depois da resposta.

> [!analogia] O ponto de táxi
>
> Você pede um carro. A central confere o cadastro e olha o pátio. Há um **motor ligado**? Ele vem na hora. Não há? Alguém tira um da garagem, liga e ajusta o banco. Terminada a corrida, o carro volta ao pátio com o motor quente, e espera um tempo. Cada carro leva **um** passageiro por vez.

```animacao
ponto-de-taxi-aws
```

## O caminho de uma chamada síncrona

**Passo a passo**

```fluxo
Porta de entrada | confere a assinatura, a permissão e o limite de simultâneas
Há ambiente livre? | um serviço interno sabe quais estão desocupados
Se sim | o pedido vai direto para ele
Se não | escolhe-se um computador, e nasce uma microVM
Preparo | baixa o código, liga a linguagem, roda o que está fora da função
Execução | o seu código recebe o evento
Resposta | volta pelo mesmo caminho, e o ambiente congela
```

O quinto passo acontece uma vez por ambiente. É a **partida fria**.

## Três fases do ambiente

| Fase | O que roda | Quantas vezes |
|---|---|---|
| Início | extensões, a linguagem, e o código **fora** da função | uma |
| Chamada | a sua função | muitas |
| Encerramento | um aviso curto às extensões | uma |

Entre duas chamadas, ele fica **congelado**: nenhum processador. Se você respondeu e deixou uma tarefa rodando "por trás", ela para no meio. Talvez continue na próxima chamada, minutos depois, com a conexão já caída.

## Vendo a memória sobreviver

```js funcao.mjs
let atendidas = 0;                        // fora: vive enquanto o ambiente viver

export async function handler() {
  atendidas += 1;                         // dentro: uma vez por chamada
  return `chamada nº ${atendidas} deste ambiente`;
}
```

```js local.mjs
// imita o que a Lambda faz: cada ambiente carrega o arquivo uma vez e atende uma chamada por vez
const ambiente = async (n) => (await import(`./funcao.mjs?ambiente=${n}`)).handler;
const a = await ambiente(1), b = await ambiente(2);
console.log("A:", await a());
console.log("A:", await a());
console.log("B:", await b());
console.log("A:", await a());
```

```text rodando no próprio computador
A: chamada nº 1 deste ambiente
A: chamada nº 2 deste ambiente
B: chamada nº 1 deste ambiente
A: chamada nº 3 deste ambiente
```

O ambiente B começou do zero. Por isso, um contador em memória nunca é "o total do sistema". E um segredo guardado ali continua ali até o ambiente morrer.

## Quantos ambientes nascem?

Como cada um atende uma chamada por vez, vale uma conta: chamadas por segundo **vezes** a duração.

```py ambientes.py
import heapq, random
random.seed(7)

def simular(por_segundo, duracao, segundos=60):
    t, livres, ocupados, frias, pico = 0.0, 0, [], 0, 0
    total = 0
    while t < segundos:
        t += random.expovariate(por_segundo)
        while ocupados and ocupados[0] <= t:
            heapq.heappop(ocupados); livres += 1
        if livres: livres -= 1
        else: frias += 1
        heapq.heappush(ocupados, t + duracao)
        pico = max(pico, len(ocupados)); total += 1
    return total, frias, pico

print(f"{'por segundo':>12}{'duração':>9}{'conta':>7}{'pico':>6}{'frias':>7}{'total':>7}")
for r, d in ((10, 0.1), (100, 0.1), (100, 1.0), (100, 0.05)):
    total, frias, pico = simular(r, d)
    print(f"{r:>12}{d:>8}s{r * d:>7.0f}{pico:>6}{frias:>7}{total:>7}")
```

```text simulação de um minuto, com chegadas ao acaso
 por segundo  duração  conta  pico  frias  total
          10     0.1s      1     7      7    627
         100     0.1s     10    22     22   6070
         100     1.0s    100   132    132   5967
         100    0.05s      5    15     15   6021
```

O pico passa da média, porque as chamadas não chegam em fila indiana. E as partidas frias são **poucas** em relação ao total: elas doem em quem está na cauda, e no primeiro minuto de um pico.

## Chamada assíncrona: outra porta

Quando um evento do S3 chama a função, ninguém espera a resposta. O pedido entra em uma **fila interna**, e um serviço chama a função por você. Se ela falhar, ele tenta mais duas vezes. Por isso, erros em chamadas assíncronas aparecem repetidos, com minutos de distância.

## Quanto tempo ele vive?

A AWS não promete. Pode ser minutos ou horas, e ele é trocado de tempos em tempos mesmo com uso constante. Seu código não pode **depender** de estar quente, nem de estar frio.

```ramos
Algo estranho acontece?
A variável guarda dados da chamada anterior -> ela está fora da função; limpe ou mova para dentro
O log da tarefa em segundo plano aparece na chamada seguinte -> espere terminar antes de responder
A primeira conexão com o banco falha depois de um tempo parado -> teste e refaça a conexão
O disco /tmp está cheio -> ele também sobrevive; apague o que criar
```

> [!atencao] Dados de um cliente na variável global
>
> Guardar "o usuário atual" fora da função funciona no teste, com uma pessoa. Em produção, a chamada seguinte, de outra pessoa, encontra o valor antigo. Fora da função ficam só conexões, configurações e segredos do **sistema**.
