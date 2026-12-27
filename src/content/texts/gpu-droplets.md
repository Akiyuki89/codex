> [!definicao]
>
> Um **GPU Droplet** é um [Droplet](/conceitos/droplets) com uma ou oito **placas de vídeo**. Você tem o servidor inteiro nas mãos: instala bibliotecas, treina modelos, gera imagens. É a opção com mais liberdade e mais trabalho.

> [!analogia] O forno industrial alugado
>
> Você aluga o forno para um fim de semana de encomendas. Ele cobra desde a hora em que **chega** até a hora em que o caminhão **leva embora**. Desligar o fogo no domingo não muda nada: o forno ainda está ocupando a sua calçada.

```animacao
forno-alugado-digitalocean
```

## Placas e preços

| GPU | Memória | Preço por hora | Para quê |
| --- | --- | --- | --- |
| RTX 4000 Ada | 20 GB | US$ 0,76 | Testes, modelos pequenos, imagens |
| RTX 6000 Ada ou L40S | 48 GB | US$ 1,57 | Modelos médios |
| AMD MI300X | 192 GB | US$ 2,59 | Modelos grandes, com muita memória |
| NVIDIA H100 | 80 GB | US$ 4,41 | Treino e inferência pesada |
| NVIDIA H200 | 141 GB | US$ 4,47 | O mesmo, com mais memória |

Valores de 27/12/2026. A cobrança é por segundo, com mínimo de 60 segundos. A **memória da placa** decide o que cabe: se o modelo não couber nela, não roda bem, por mais rápida que a placa seja.

Cada placa existe em poucas regiões. As RTX e a L40S, por exemplo, só em Toronto (`tor1`). Contas novas costumam precisar pedir [aumento de limite](/conceitos/limites-da-digitalocean).

## Criar

```bash
doctl compute size list | grep gpu
doctl compute droplet create treino-01 --region tor1 \
  --size gpu-4000adax1-20gb --image gpu-h100x1-base \
  --ssh-keys "$ID_DA_CHAVE" --wait
```

A imagem `gpu-h100x1-base` já vem com os drivers da NVIDIA e serve para todos os planos de uma placa, apesar do nome. Para as placas da AMD, use `gpu-amd-base`. Com uma imagem comum, você mesmo instala os drivers.

```bash
ssh root@203.0.113.10
nvidia-smi
```

`nvidia-smi` mostra a placa, a memória ocupada e a temperatura. Se o treino roda e o uso da GPU fica perto de zero, o programa está usando só o processador.

## Os dois discos

| Disco | Sobrevive? | Use para |
| --- | --- | --- |
| **Boot** | Sim, e entra no snapshot | Sistema e programas |
| **Scratch** | Não | Cópia temporária dos dados de treino |

Grave o ponto do treino (checkpoint) de tempos em tempos no [Spaces](/conceitos/spaces). Um treino de 20 horas sem checkpoint, interrompido na hora 19, começa do zero.

## Spot: barato e com prazo incerto

Os **Spot GPU Droplets**, em prévia pública, usam placas que estão sobrando. O preço muda por dia e nunca passa do normal. Quando a DigitalOcean precisa da placa, avisa **10 minutos** antes e a máquina some. Servem para trabalho que grava o progresso e sabe continuar. Hoje são modelos grandes, como MI350X e B300, em `atl1`, `ric1`, `mkc1` e `mem1`.

## Quando não é o caso

- Só quer respostas de um modelo pronto: [serverless](/conceitos/inferencia-serverless-na-digitalocean).
- Quer o modelo próprio sem cuidar do servidor: [dedicada](/conceitos/inferencia-dedicada-na-digitalocean).
- Vários trabalhos de GPU disputando placas: um [grupo de nós com GPU no DOKS](/conceitos/node-pools-no-doks).
- Oito placas em máquina física só sua: **Bare Metal GPUs**, por contrato.

> [!nao] Desligar para economizar
>
> O comando de desligar não para a cobrança. Tire o [snapshot](/conceitos/snapshots-na-digitalocean), confira que ficou pronto e destrua a máquina. O snapshot custa centavos por GB.

> [!atencao] Não dá para redimensionar
>
> GPU Droplets não mudam de plano. Para trocar de placa, crie outro a partir do snapshot.
