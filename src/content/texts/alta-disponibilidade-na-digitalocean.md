> [!definicao]
>
> **Alta disponibilidade** é continuar atendendo quando **uma** peça quebra. Consegue-se com peças em dobro, um teste que percebe a queda e um desvio automático. Falta um dos três, e a peça extra só enfeita a fatura.

> [!analogia] Dois de cada
>
> O avião tem dois motores, dois pilotos e dois rádios. Não porque vai falhar hoje, mas porque **um dia** falha, e lá em cima não há acostamento. Só que os dois motores bebem do **mesmo tanque**: se o combustível for ruim, ter dois não ajuda.

```animacao
dois-de-cada-digitalocean
```

## Camada por camada

| Camada | Um só | Em dobro |
| --- | --- | --- |
| Entrada | Balanceador com 1 nó | `size_unit = 2` |
| Aplicação | 1 Droplet | 2 ou mais, atrás do balanceador |
| App Platform | 1 contêiner | 2 ou mais, em plano que permite escalar |
| Kubernetes | 1 nó, controle comum | 3 nós, [controle em HA](/conceitos/criar-um-cluster-doks) e réplicas espalhadas |
| Banco | Só a principal | Principal e [reserva](/conceitos/standby-e-replicas-na-digitalocean) |
| Arquivos | Volume em um Droplet | [Spaces](/conceitos/spaces) |

## Quanto tempo parado é aceitável

| Promessa | Parado por mês |
| --- | --- |
| 99% | cerca de 7 horas |
| 99,5% | cerca de 3 horas e 40 minutos |
| 99,9% | cerca de 43 minutos |
| 99,95% | cerca de 22 minutos |

O banco gerenciado, por exemplo, promete 99,95% com reserva e 99,5% sem (27/12/2026). Se a promessa não é cumprida, você recebe **crédito**, e não as vendas perdidas. E as peças em fila somam as falhas: três serviços de 99,9%, um dependendo do outro, dão perto de 99,7%.

## Aqui não há zonas

Outras nuvens dividem a região em **zonas**, prédios separados. Na DigitalOcean, a [região](/conceitos/regioes-da-digitalocean) é um datacenter. Dois Droplets em `nyc3` podem até cair na mesma máquina física. Para saber:

```bash
doctl compute droplet neighbors ID_DO_DROPLET
```

O comando lista os seus Droplets que dividem a máquina com esse. Se os dois `web` aparecerem juntos, destrua um e crie outro.

Contra a queda do prédio inteiro, só outra região. O caminho é a [recuperação de desastre](/conceitos/recuperacao-de-desastre-na-digitalocean) ou, para poucos, duas regiões atendendo juntas atrás do balanceador global. O código da segunda opção é outro: o banco continua aceitando gravação em um lugar só.

## O programa também participa

- **Tente de novo**, com espera crescente, quando o banco troca de máquina.
- **Desista rápido.** Uma chamada sem limite de tempo segura a fila inteira.
- **Aceite pedido repetido.** O cliente vai clicar duas vezes. Veja [idempotência](/conceitos/idempotencia).
- **Encerre com calma.** Na troca de versão, termine o que começou antes de sair.

## Derrube de propósito

| Teste | Esperado |
| --- | --- |
| Desligar um Droplet da dupla | Ninguém percebe |
| Parar o programa e deixar a máquina ligada | O teste de saúde tira da roda |
| Reiniciar o banco pela manutenção | Alguns erros por segundos, e volta sozinho |
| Encher o disco em um ambiente de teste | O [alerta](/conceitos/alertas-na-digitalocean) chega antes |

Marque hora, avise o time e anote quanto demorou.

> [!nao] Dobrar tudo no primeiro dia
>
> Um blog não precisa de seis máquinas. Some quanto custa uma hora parada e compare com o dobro da fatura. Muitas vezes, um [backup](/conceitos/backups-de-droplets) testado e um servidor que se recria em dez minutos bastam.

> [!atencao] Cópia ao vivo copia o erro
>
> A reserva repete o `DELETE` sem `WHERE` no mesmo instante. Alta disponibilidade protege de peça quebrada, e só o [backup](/conceitos/backup-de-banco-na-digitalocean) protege de gente.
