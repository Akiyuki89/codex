> [!definicao]
>
> Em um jogo com **servidor dedicado**, cada partida roda em um programa que é a **autoridade**: ele decide quem acertou quem. No GKE, o projeto aberto **Agones** cria, reserva e protege esses servidores.

> [!analogia] O torneio de xadrez
>
> O salão tem mesas. Algumas estão **em jogo**, outras **prontas**, com as peças arrumadas. Chegou uma dupla? Vai para uma pronta, na hora, e alguém arruma mais uma. O zelador pode recolher mesas **vazias**, mas **nunca** a que tem uma partida.

```animacao
torneio-de-xadrez
```

## Por que o Kubernetes comum não basta

| Site | Partida |
| --- | --- |
| Qualquer cópia atende qualquer pedido | Os dez jogadores estão **naquela** cópia |
| Desligar uma é normal | Desligar uma **estraga** o jogo de dez pessoas |
| HTTP, atrás de um balanceador | **UDP**, direto na porta do servidor |
| Cresce pelo processador | Cresce pelo número de partidas **livres** |

## Uma frota de servidores

```yaml frota.yaml
apiVersion: agones.dev/v1
kind: Fleet
metadata:
  name: arena
spec:
  replicas: 20
  scheduling: Packed # junta as partidas em poucas máquinas
  template:
    spec:
      ports:
        - name: jogo
          portPolicy: Dynamic # uma porta livre da máquina
          containerPort: 7654
          protocol: UDP
      health:
        initialDelaySeconds: 10
        periodSeconds: 5
      template:
        spec:
          containers:
            - name: arena
              image: southamerica-east1-docker.pkg.dev/loja-prod/jogos/arena:1.4.0
              resources:
                requests:
                  cpu: 500m
                  memory: 512Mi
                limits:
                  memory: 512Mi
---
apiVersion: autoscaling.agones.dev/v1
kind: FleetAutoscaler
metadata:
  name: arena
spec:
  fleetName: arena
  policy:
    type: Buffer
    buffer:
      bufferSize: 10 # sempre dez partidas prontas, de sobra
      minReplicas: 10
      maxReplicas: 300
```

Quando dez jogadores se encontram, o organizador de partidas **reserva** um servidor:

```yaml reserva.yaml
apiVersion: allocation.agones.dev/v1
kind: GameServerAllocation
spec:
  selectors:
    - matchLabels:
        agones.dev/fleet: arena
```

A resposta traz o **endereço e a porta**. O jogo de cada um se conecta ali. Enquanto o estado é `Allocated`, ninguém desliga.

## O caminho do jogador

**Do botão à partida**

```fluxo
O jogador aperta "jogar", por HTTPS
O organizador junta dez, por habilidade e distância
Reserva um servidor pronto na região mais próxima
Entrega o endereço e um ingresso assinado
Todos se conectam por UDP
A partida acaba, o resultado é gravado, e o servidor some
```

> [!atencao] O firewall e o IP
>
> Os nós precisam de **IP público**, e o firewall, da faixa de portas UDP do Agones, de 7000 a 8000. É um caso raro em que se expõe o nó. Por isso, use um grupo de nós **só** para as partidas, com uma conta sem nenhum papel.

> [!atencao] Atualizar com gente jogando
>
> A versão nova entra nos servidores **livres**. Os ocupados terminam e só então somem. Uma troca de versão dura o tempo da partida mais longa. O GKE Autopilot e as atualizações dos nós precisam respeitar isso: dê um prazo de encerramento generoso.

## Onde economizar

- **Spot** para partidas curtas, se um corte com aviso de poucos segundos for tolerável. Para as valendo ranking, não.
- `Packed` deixa máquinas inteiras vazias, e o autoscaler as desliga.
- A saída para a internet costuma ser a surpresa: meça os **kbps por jogador** antes do lançamento.

> [!nao] Guardar o resultado só no servidor da partida
>
> Ele some segundos depois do fim. O resultado vai para um banco **antes** de avisar que acabou, com um identificador, para que gravar duas vezes não dê o prêmio em dobro.

> [!dominio]
>
> A espera na fila e a distância até o servidor pesam mais do que gráficos de processador. Meça o **ping no aparelho do jogador**, por cidade e por operadora. São Paulo atende bem o Sudeste. Do Norte do país, às vezes a rota passa por Miami, e nenhuma máquina mais rápida resolve isso.
