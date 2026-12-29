> [!definicao]
>
> **Exfiltração** é a saída não autorizada de dados. Mesmo com o conteúdo cifrado, sobram o **volume**, o **destino**, a **hora** e a **máquina**. Detectar é notar quando um deles foge do costume.

> [!analogia] A conta de água
>
> A conta da **padaria** vem alta todo mês. Normal: lá se lava muita forma. A do **Seu Zé**, que mora sozinho, vem sempre em trinta reais. Um mês, chega em **trezentos**. Ninguém viu água no chão. Mas a conta grita: há um **cano furado**. Se a companhia só ligasse para quem passa de mil, a padaria receberia ligação todo mês, e o Seu Zé **nunca**.

```animacao
conta-de-agua-cy
```

## Modelo mental

Quem quer levar dados precisa **passar por algum lugar**: internet, e-mail, nuvem, um pen drive. Pode ir devagar, pode cifrar, pode usar um serviço conhecido. Não pode fazer o volume **não existir**.

No ATT&CK, a tática é a TA0010, *Exfiltration*.

## Cada um com o seu costume

O programa olha 13 dias e compara com hoje:

```py saida.py
from statistics import median

GB = {  # enviados para fora, por dia, nas duas últimas semanas; o último valor é hoje
    "portal": [3.1, 2.8, 3.4, 2.2, 1.9, 3.0, 3.3, 2.9, 3.2, 2.4, 1.8, 3.1, 3.0, 3.4],
    "backup": [40, 41, 40, 42, 41, 43, 42, 43, 44, 43, 44, 45, 44, 46],
    "arquivos": [0.2, 0.3, 0.2, 0.0, 0.1, 0.2, 0.4, 0.2, 0.3, 0.1, 0.0, 0.2, 0.3, 18.6],
    "camera-3": [0.0] * 13 + [0.9],
}

for maquina, dias in GB.items():
    *antes, hoje = dias
    centro = median(antes)
    folga = max(median(abs(d - centro) for d in antes) * 1.4826, 0.1)
    desvio = (hoje - centro) / folga
    print(f"{maquina:9} normal {centro:5.1f} GB  hoje {hoje:5.1f} GB  desvio {desvio:6.1f}  {'ALERTA' if desvio > 6 else ''}")
```

O resultado:

```text saída
portal    normal   3.0 GB  hoje   3.4 GB  desvio    1.3
backup    normal  43.0 GB  hoje  46.0 GB  desvio    2.0
arquivos  normal   0.2 GB  hoje  18.6 GB  desvio  124.1  ALERTA
camera-3  normal   0.0 GB  hoje   0.9 GB  desvio    9.0  ALERTA
```

Repare no que um limite fixo de 30 GB faria: tocaria **todo dia** para o backup e **nunca** para os 18,6 GB do servidor de arquivos.

A câmera enviou menos de 1 GB, o menor valor da lista. É alerta mesmo assim: câmera **não fala** com a internet.

## Por que mediana

Se um dia do histórico já teve um pico, a **média** sobe junto e esconde o próximo. A **mediana**, o valor do meio, quase não se mexe. A linha com `1.4826` faz a mesma coisa com a variação. O `0.1` evita que uma máquina paradíssima dispare por alguns megabytes.

## Somar contexto

| Sinal | Pergunta |
| --- | --- |
| **Destino novo** | Alguém aqui já falou com ele? |
| **Hora** | Três da manhã de domingo? |
| **Direção** | Enviou muito mais do que recebeu? |
| **Tipo** | Serviço de arquivos que a escola não usa? |
| **Antes** | Houve login estranho ou arquivo grande criado? |
| **DNS** | Milhares de consultas compridas a um domínio só? |

O último pega um caso curioso: dados escondidos em **perguntas** de DNS. O volume é pequeno, e a quantidade de nomes diferentes é enorme.

## Impedir é mais barato

**A torneira fechada**

```fluxo
Servidor não navega na internet
Só fala com uma lista de destinos
O resto é recusado e registrado
Recusa nova? Alguém olha
```

Com a saída fechada por padrão, um servidor invadido tem dificuldade para enviar **e** para receber ordens. E cada recusa vira um sinal limpo.

- [ ] Sei quais servidores precisam de internet, e para onde
- [ ] Os outros não têm saída
- [ ] Guardo volume por máquina e por destino, de 90 dias
- [ ] O alerta diz **quanto**, **para onde** e **qual conta** estava ativa
- [ ] Leitura de muitas fichas por uma conta gera alerta na **aplicação**

O último item é o mais precoce de todos. Antes de sair pela rede, alguém **leu** novecentas fichas.

> [!nao] Olhar só para a internet
>
> A cópia pode ir primeiro para outra máquina da casa, e só depois para fora. Meça também o tráfego **entre** servidores.

> [!atencao] Um dia normal pode ser enorme
>
> Migração, vídeo da formatura, primeira cópia na nuvem. Antes de bloquear, pergunte. Um aviso no calendário da equipe evita metade dos sustos.
