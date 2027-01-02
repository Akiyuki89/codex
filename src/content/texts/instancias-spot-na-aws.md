> [!definicao]
>
> Uma **instância Spot** é uma máquina EC2 igual às outras, que está **sobrando** no data center. A AWS vende com desconto e avisa: "quando alguém pagar o preço cheio, eu pego de volta". Você recebe o aviso **dois minutos** antes.

> [!analogia] A mesa sem reserva
>
> O restaurante cheio tem uma mesa vazia, reservada para as 21h. O garçom oferece à Jandira: "pode sentar, pela metade do preço, mas **se eles chegarem, a senhora levanta**". Para um café, é um presente. Para o jantar de noivado, é um desastre. A mesa é a mesma. Muda o que você veio fazer.

```animacao
mesa-sem-reserva-aws
```

## O desconto e o risco

O **Spot Instance Advisor**, página pública da AWS, mostra o desconto médio do último mês e com que frequência cada tipo foi interrompido. Em São Paulo, no dia 2 de janeiro de 2027:

| Tipo | Desconto | Interrompidas no mês |
|---|---|---|
| m7i.large | 82% | mais de 20% |
| c7g.xlarge | 71% | mais de 20% |
| t4g.large | 61% | mais de 20% |
| m7g.large | 38% | mais de 20% |

Os tipos pequenos e populares são os mais disputados. Entre os 712 tipos da lista, 158 tinham menos de 5% de interrupção. **Ser flexível** com o tipo vale mais que procurar o mais barato. E esses números mudam toda semana.

## Salvar o progresso muda tudo

Um trabalho de dez horas, em máquinas interrompidas ao acaso. Uma versão recomeça do zero a cada interrupção. A outra salva a cada dez minutos:

```py forno.py
import random
random.seed(5)
DEMANDA, SPOT = 0.1301, 0.1301 * (1 - .38)            # m7g.large com 38% de desconto
TRABALHO, VOLTAR = 600, 5                             # minutos: 10 horas, e 5 para conseguir outra máquina

def rodar(chance_hora, salva):
    feito = gasto = relogio = 0
    while feito < TRABALHO:
        falta = TRABALHO - feito
        ate_cair = random.expovariate(chance_hora / 60)
        if ate_cair >= falta: return gasto + falta, relogio + falta
        gasto += ate_cair; relogio += ate_cair + VOLTAR
        if salva: feito += ate_cair - ate_cair % salva
    return gasto, relogio

print(f"sob demanda: 10,0 h e US$ {10 * DEMANDA:.2f}".replace("US$ 1.", "US$ 1,"))
for chance in (.02, .10, .25):
    for salva, nome in ((0, "recomeça do zero"), (10, "salva a cada 10 min")):
        r = [rodar(chance, salva) for _ in range(4000)]
        horas = sum(x[1] for x in r) / len(r) / 60; custo = sum(x[0] for x in r) / len(r) / 60 * SPOT
        print(f"cai {100 * chance:2.0f}% por hora, {nome:20}: {horas:5.1f} h e US$ {custo:.2f}")
```

```text simulação
sob demanda: 10,0 h e US$ 1,30
cai  2% por hora, recomeça do zero    :  11.1 h e US$ 0.89
cai  2% por hora, salva a cada 10 min :  10.0 h e US$ 0.81
cai 10% por hora, recomeça do zero    :  17.3 h e US$ 1.38
cai 10% por hora, salva a cada 10 min :  10.2 h e US$ 0.81
cai 25% por hora, recomeça do zero    :  46.0 h e US$ 3.64
cai 25% por hora, salva a cada 10 min :  10.4 h e US$ 0.82
```

Com interrupções raras, a diferença é pequena. Quando ficam frequentes, a versão que recomeça custa **mais** que a máquina garantida e ainda atrasa. A que salva quase não sente.

## Ouvir o aviso

Dentro da máquina, o aviso aparece em um endereço que responde 404 enquanto está tudo bem:

```py aviso.py
import json, time, urllib.error, urllib.request
BASE = "http://169.254.169.254/latest"

def ficha():
    p = urllib.request.Request(f"{BASE}/api/token", method="PUT",
                               headers={"X-aws-ec2-metadata-token-ttl-seconds": "300"})
    return urllib.request.urlopen(p, timeout=1).read().decode()

def vai_cair(base=BASE, pega_ficha=ficha):
    p = urllib.request.Request(f"{base}/meta-data/spot/instance-action",
                               headers={"X-aws-ec2-metadata-token": pega_ficha()})
    try: return json.load(urllib.request.urlopen(p, timeout=1))
    except urllib.error.HTTPError as e:
        if e.code == 404: return None               # nada marcado
        raise

def vigiar(salvar, intervalo=5, **k):
    while not (aviso := vai_cair(**k)): time.sleep(intervalo)
    print("aviso:", aviso["action"], "às", aviso["time"]); salvar()
```

```text contra um imitador do endereço da AWS
pergunta 1: 404, segue trabalhando
pergunta 2: 404, segue trabalhando
pergunta 3: 200
aviso: terminate às 2027-01-02T14:32:00Z
progresso salvo, parei de pegar trabalho novo
```

Há um segundo sinal, a **recomendação de rebalanceamento**, que pode chegar antes dos dois minutos. Ele diz "o risco subiu", sem certeza de queda.

## Pedir direito

- **Dez tipos ou mais**, em todas as zonas. Cada par tipo e zona é um estoque separado.
- Estratégia **`price-capacity-optimized`**: procura onde há mais sobra e, entre esses, o mais barato. A `lowest-price` corre atrás do estoque mais disputado.
- Em um [Auto Scaling group](/conceitos/launch-template-no-auto-scaling), misture com máquinas garantidas.
- Não há lance. Você paga o preço do momento, que muda devagar.

## Serve ou não serve

| Serve | Não serve |
|---|---|
| fila de trabalhos que podem repetir | banco de dados |
| testes e compilação | sistema com uma máquina só |
| conversão de vídeo, relatórios, treino com salvamento | tarefa de oito horas que não salva |
| parte dos servidores web, atrás do balanceador | sessão de usuário na memória |

O Fargate tem a versão dele, o [Fargate Spot](/conceitos/capacity-providers-e-fargate-spot).

> [!atencao] Spot em tudo, na véspera da promoção
>
> No dia de maior movimento do ano, todo mundo quer máquina ao mesmo tempo. É justamente quando a sobra acaba, e as suas somem **juntas**. Guarde uma base garantida que aguente o essencial sozinha, e teste a queda com o [FIS](/conceitos/o-que-e-engenharia-do-caos-na-aws).
