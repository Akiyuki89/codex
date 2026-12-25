## GPU

```yaml
containers:
  - name: modelo
    image: ghcr.io/loja/inferencia:1.0.0
    resources:
      limits:
        nvidia.com/gpu: 1      # inteira: não existe 0.5
```

- A máquina precisa do **NVIDIA GPU Operator**, ou equivalente.
- Ponha um taint nela. Senão, a sua API vai morar em uma máquina de GPU, bem mais cara.
- Dividir uma placa pede MIG, *time-slicing* ou o novo DRA.

> [!analogia]
>
> GPU é a **sala de cirurgia**: cara, poucas, e ninguém usa para reunião.

## Treino e lote

Um treino com 8 pods não serve com 7: ou vão **todos**, ou nenhum. O **Kueue** segura a fila, respeita a cota de cada time e só libera quando cabe tudo.

## Servidor de jogo

Cada partida é um processo com jogadores dentro. O **Agones** sabe quais estão ocupados e nunca derruba esses para encolher.

```yaml
apiVersion: agones.dev/v1
kind: Fleet
metadata:
  name: partidas
  namespace: loja
spec:
  replicas: 5
  template:
    spec:
      ports:
        - { name: jogo, containerPort: 7654 }
      template:
        spec:
          containers:
            - name: servidor
              image: ghcr.io/loja/jogo:1.0.0
```

## Conexão que não acaba

Chat, WebSocket e streaming mudam as regras:

- **Escala:** por número de conexões, e não por CPU.
- **Deploy:** as conexões caem. O cliente precisa reconectar com espera sorteada.
- **Encolher:** 5 minutos de `terminationGracePeriodSeconds`, ou mais.

## Outros

| Caso | Olhe |
| --- | --- |
| Spark, Flink | Os operators deles |
| Função que dorme até alguém chamar | Knative, ou KEDA |
| Máquina virtual ao lado dos pods | KubeVirt |
| Runner do CI | Actions Runner Controller |

> [!dominio]
>
> Quase todo caso especial já tem um operator. Procure antes de escrever o seu.
