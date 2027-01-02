> [!definicao]
>
> Em um jogo de várias pessoas, um **servidor dedicado** é o programa que manda na partida: ele diz onde cada um está e quem acertou quem. O **Amazon GameLift Servers** liga esses programas em máquinas da AWS, encontra vaga para os jogadores e desliga o que sobrou.

> [!analogia] As mesas de dominó da praça
>
> Cada **mesa** de dominó precisa de quatro pessoas. Um senhor na entrada pergunta o nível de cada um e monta mesas **parelhas**. Se a fila demora, ele aceita uma diferença maior. De noite, com a praça vazia, recolhe as mesas. Mas nunca puxa a mesa com a partida **no meio**.

```animacao
mesas-de-domino-aws
```

## Por que um site comum não serve

Um site guarda tudo no banco, e qualquer cópia atende qualquer pessoa. Um jogo muda de estado 30 vezes por segundo. Não dá para ir ao banco a cada passo, então a partida vive **na memória** de um processo.

Isso quebra três costumes da nuvem:

| Costume | No jogo |
|---|---|
| O balanceador escolhe qualquer cópia | os dez jogadores precisam cair no **mesmo** processo |
| Sobrou máquina, desliga | desligar mata uma partida |
| Protocolo HTTP | quase sempre **UDP**, sem garantia de entrega e sem espera |

## As palavras

**Do botão "jogar" à partida**

```fluxo
O jogador pede uma partida | o seu back-end recebe
O FlexMatch junta pessoas parecidas | uma sala com oito
A fila escolhe o lugar | a região com menor atraso para todos
Um processo livre recebe a sessão | game session
Cada jogador recebe endereço e porta | e conecta direto no processo
```

- **Frota** (*fleet*): as máquinas, com o seu jogo instalado.
- **Processo**: uma cópia do servidor. Cabem várias por máquina.
- **Sessão de jogo**: uma partida, em um processo.

## Montar times parelhos

As regras do FlexMatch são um arquivo. Este forma dois times de quatro e aceita uma diferença média de 10 pontos. Depois de 15 segundos de espera, aceita 60:

```json regras.json
{
  "name": "corrida_de_carrinhos",
  "ruleLanguageVersion": "1.0",
  "playerAttributes": [{ "name": "nivel", "type": "number", "default": 100 }],
  "teams": [
    { "name": "azul", "minPlayers": 4, "maxPlayers": 4 },
    { "name": "verde", "minPlayers": 4, "maxPlayers": 4 }
  ],
  "rules": [
    {
      "name": "TimesParelhos",
      "type": "distance",
      "measurements": ["avg(teams[*].players.attributes[nivel])"],
      "referenceValue": "avg(flatten(teams[*].players.attributes[nivel]))",
      "maxDistance": 10
    }
  ],
  "expansions": [
    { "target": "rules[TimesParelhos].maxDistance", "steps": [{ "waitTimeSeconds": 15, "value": 60 }] }
  ]
}
```

O que essa última parte compra? Uma simulação com a mesma ideia, em que salas de oito só juntam gente com nível próximo:

```py filas.py
import random

def simula(cede):
    random.seed(7)
    fila, esperas, diferencas = [], [], []
    for t in range(1800):                                     # meia hora, um jogador a cada 2 s
        if t % 2 == 0:
            fila.append((random.gauss(100, 30), t))
        fila.sort()
        for i in range(len(fila) - 7):
            sala = fila[i:i + 8]
            espera = t - min(x[1] for x in sala)
            limite = 10 + (max(0, espera - 15) * 1.5 if cede else 0)
            if sala[-1][0] - sala[0][0] <= limite:
                esperas += [t - x[1] for x in sala]
                diferencas.append(sala[-1][0] - sala[0][0])
                del fila[i:i + 8]
                break
    esperas.sort()
    print(f"{'cede com o tempo' if cede else 'regra fixa':18} espera comum {esperas[len(esperas) // 2]:>4} s"
          f"   pior {esperas[-1]:>5} s   diferença média {sum(diferencas) / len(diferencas):>3.0f}   sem sala {len(fila)}")

simula(False)
simula(True)
```

O resultado:

```text saída
regra fixa         espera comum   48 s   pior  1542 s   diferença média   9   sem sala 52
cede com o tempo   espera comum   12 s   pior    84 s   diferença média  48   sem sala 12
```

São 900 pessoas. Com a regra fixa, quem joga muito bem ou muito mal espera alguém igual, que talvez não venha: houve quem esperasse 25 minutos. Ceder com o tempo piora um pouco as partidas e esvazia a fila. Nenhum jogador perdoa a fila.

## Quantas máquinas

Cada máquina roda vários processos. A conta é de vagas, e não de processador:

```py frota.py
import math
salas_por_maquina, jogadores_por_sala, hora = 10, 8, 0.139    # c6g.large em São Paulo

por_hora = [90, 40, 20, 10, 10, 20, 60, 120, 180, 240, 300, 420, 500, 460, 420, 460, 600, 900, 1400, 1900, 2000, 1600, 900, 300]
maquinas = [math.ceil(j / jogadores_por_sala / salas_por_maquina * 1.2) for j in por_hora]   # 20% de folga
print("no pico:", max(maquinas), "máquinas; de madrugada:", min(maquinas))
print(f"sempre no tamanho do pico: US$ {max(maquinas) * 24 * 30 * hora:8.2f} por mês")
print(f"seguindo os jogadores:     US$ {sum(maquinas) * 30 * hora:8.2f} por mês")
```

```text um dia comum, de 10 a 2.000 jogadores
no pico: 30 máquinas; de madrugada: 1
sempre no tamanho do pico: US$  3002.40 por mês
seguindo os jogadores:     US$   850.68 por mês
```

O preço por hora já inclui o serviço e vem da lista pública de janeiro de 2027. As salas por máquina são um palpite: descubra as suas com um teste de carga.

Existem máquinas [Spot](/conceitos/instancias-spot-na-aws), bem mais baratas, que a AWS pode tomar de volta com dois minutos de aviso. Servem para partidas curtas. Em uma de quarenta minutos, o aviso não ajuda.

## Não derrubar a partida

Ligue a **proteção de sessão**. Com ela, a frota só desliga uma máquina quando as partidas dela acabam. Para publicar uma versão nova:

**Trocar a versão sem expulsar ninguém**

```fluxo
Criar uma frota nova | com a versão nova
Apontar o apelido para ela | as próximas salas já nascem lá
Esperar a frota velha esvaziar | as partidas terminam
Apagar a frota velha | sem nenhum jogador dentro
```

## O que existe em São Paulo

| Peça | São Paulo |
|---|---|
| Frota de máquinas | sim |
| Fila de colocação | sim |
| FlexMatch (regras e busca de partida) | **não**: crie em outra região, e a sala pode nascer em São Paulo |

A busca acontece uma vez por partida, e 150 ms a mais ali não se percebem. Durante o jogo, sim. Por isso a **sala** fica perto.

## Nomes parecidos

O serviço se chamava **Amazon GameLift**. Hoje é **GameLift Servers**, para separar do **GameLift Streams**, que é outra coisa: o jogo roda em uma placa de vídeo na AWS, e a pessoa recebe a imagem pelo navegador. O **GameLift Anywhere** usa a mesma organização de salas em máquinas suas.

## Quando não usar

```ramos
Como é o seu jogo?
Cartas, palavras, xadrez, turnos -> API com WebSocket e DynamoDB; não precisa de servidor dedicado
Ação em tempo real, com placar que importa -> GameLift Servers
Dois amigos, sem competição -> um dos jogadores hospeda a partida
Time que já domina Kubernetes -> Agones no EKS, com mais trabalho e mais controle
```

> [!atencao] Confiar no que o celular diz
>
> Se o aplicativo manda "acertei, ganhei 100 pontos", alguém vai editar esse aplicativo. O cliente manda **intenções** ("atirei para lá"), e o servidor decide. Essa divisão precisa nascer com o jogo: refazer depois é escrever outro.
