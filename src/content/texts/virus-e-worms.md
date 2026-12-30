> [!definicao]
>
> Um **vírus** se copia para dentro de **outros arquivos** e precisa que alguém os abra. Um ***worm*** (verme) se copia pela **rede**, sozinho, explorando uma falha ou uma senha fraca.

> [!analogia] O carrapicho e a formiga
>
> O carrapicho fica parado até uma meia passar. Vai longe, desde que alguém o leve. A formiga não espera ninguém. Acha uma fresta, chama as outras, e de manhã a cozinha inteira está tomada.

```animacao
carrapicho-e-formiga
```

## Lado a lado

| | Vírus | *Worm* |
| --- | --- | --- |
| Precisa de carona | sim | não |
| Precisa de alguém abrir | sim | não |
| Velocidade | dias | minutos |
| Rastro | arquivos alterados | uma máquina procurando todas as outras |
| Hoje | raro na forma clássica | parte de casos grandes |

Há misturas. No Brasil, em 2025, uma campanha se espalhou pelo **WhatsApp Web**: em computadores infectados, o programa mandava a si mesmo para os contatos. Andava sozinho, e ainda dependia de alguém abrir o arquivo que recebia de um conhecido.

## Uma rede no papel

Sem escrever nada que se espalhe de verdade, dá para calcular. O modelo abaixo é só uma lista de números: 200 máquinas, em 4 salas. A cada rodada, cada máquina doente alcança três outras ao acaso. Se a sorteada tiver a correção, nada acontece.

```py modelo.py
import random

def simula(corrigidas, separada, sementes=200, n=200, salas=4):
    soma = 0
    for s in range(sementes):
        r = random.Random(s)
        protegida = [r.random() < corrigidas for _ in range(n)]
        protegida[0] = False
        doente = {0}
        for _ in range(12):
            novas = set()
            for m in doente:
                for _ in range(3):
                    alvo = r.randrange(n)
                    if separada and alvo % salas != m % salas:
                        continue                 # o firewall entre as salas barra
                    if not protegida[alvo]:
                        novas.add(alvo)
            doente |= novas
        soma += len(doente)
    return soma / sementes

print("corrigidas   rede única   rede separada")
for c in (0.0, 0.5, 0.8, 0.95):
    print(f"{c:>9.0%} {simula(c, False):>11.0f} {simula(c, True):>14.0f}")
```

O resultado:

```text saída
corrigidas   rede única   rede separada
       0%         200             47
      50%         100             16
      80%          35              4
      95%           4              1
```

Leia por linha e por coluna. Separar corta o pior caso para uma sala. Corrigir reduz em todos. E há um efeito extra: com 95% corrigidas, até as poucas sem correção ficam quase sempre a salvo, porque a doença não encontra caminho. É a mesma ideia da vacinação.

O modelo é grosseiro. Serve para comparar decisões, e não para prever um caso.

## Do que o worm precisa

1. Uma máquina que **alcance** outra.
2. Um serviço **escutando** do outro lado.
3. Uma **falha** sem correção, ou uma senha repetida.

Tire um dos três. Computadores de alunos não precisam conversar entre si. Um firewall em cada máquina, recusando conexões que chegam, elimina o caminho mais comum sem atrapalhar ninguém.

- [ ] Firewall ligado em todas as estações, negando entrada.
- [ ] Portas de arquivos (445) só entre estação e servidor.
- [ ] Senha de administrador local diferente em cada máquina.
- [ ] Correções com prazo, medidas toda semana.
- [ ] Equipamento que não recebe mais correção em rede própria.

## Reconhecer

O *worm* faz barulho. Uma máquina que nunca falou com ninguém começa a procurar **todas**:

```text conexoes.txt
09:10 10.20.1.14 10.20.0.5 445
09:10 10.20.1.22 10.20.0.5 445
09:11 10.20.1.31 10.20.1.1 445
09:11 10.20.1.31 10.20.1.2 445
09:11 10.20.1.31 10.20.1.3 445
09:11 10.20.1.31 10.20.1.4 445
09:11 10.20.1.31 10.20.1.5 445
```

```bash
awk '{ if (!v[$2,$3]++) n[$2]++ } END { for (m in n) print n[m], m }' conexoes.txt | sort -rn
```

```text saída
5 10.20.1.31
1 10.20.1.22
1 10.20.1.14
```

Conte **destinos diferentes por origem**. O servidor de arquivos recebe muitos, e é normal. Uma estação procurando muitos não é.

## Se estiver acontecendo

1. **Separe** antes de limpar. Desligar a ligação entre as salas ganha tempo.
2. Não reinicie nem desligue tudo no impulso; tire da rede.
3. Corrija a falha **antes** de religar, ou a máquina limpa adoece de novo.
4. Volte sala por sala.

> [!nao] Só aritmética
>
> A simulação não toca a rede nem copia arquivo. As conexões da tabela são inventadas.

> [!atencao] Mude um número
>
> Troque o `3` por `1` no modelo e rode. O que muda mais o resultado: quão agressivo ele é, ou quantas máquinas estão corrigidas?

## Fontes

- [Kaspersky: campanha que se espalhava pelo WhatsApp Web](https://securelist.com/maverick-banker-distributing-via-whatsapp/117715/)
- [ATT&CK T1210: exploração de serviços remotos](https://attack.mitre.org/techniques/T1210/)
