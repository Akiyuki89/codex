> [!definicao]
>
> **Alarme falso**, ou falso positivo, é o alerta que toca sem haver problema. Alguns são inevitáveis. O risco é o **excesso**: a equipe para de olhar, e o verdadeiro passa no meio.

> [!analogia] O alarme do carro
>
> Na rua da Bia, um **alarme de carro** dispara quando passa caminhão. Na primeira noite, todos vão à janela. Na décima, **ninguém** levanta. Na décima primeira, levam o carro de verdade, com o alarme berrando. Arrancar o alarme não resolve. O mecânico pergunta **o que** faz disparar, descobre que é a **vibração**, e ajusta só aquele sensor. O da porta continua igual.

```animacao
alarme-do-carro-cy
```

## Medir primeiro

Cada alerta fechado deixa quatro dados: regra, era real, motivo do engano, minutos gastos. Um programa curto resume o mês, com números inventados:

```py ruido.py
import csv
from collections import Counter, defaultdict

total, reais, minutos, motivos = Counter(), Counter(), Counter(), defaultdict(Counter)
for t in csv.DictReader(open("triagem.csv")):
    r = t["regra"]
    total[r] += 1
    reais[r] += t["real"] == "sim"
    minutos[r] += int(t["min"])
    motivos[r][t["motivo"]] += t["real"] == "não"

print(f"{'regra':22} alertas  reais  acerto  horas  maior causa de engano")
for r, n in total.most_common():
    causa, vezes = motivos[r].most_common(1)[0]
    print(f"{r:22} {n:7} {reais[r]:6} {reais[r]/n:7.0%} {minutos[r]/60:6.1f}  {causa} ({vezes})")
```

A saída:

```text saída
regra                   alertas  reais  acerto  horas  maior causa de engano
programa sem assinatura     412      1      0%   27.5  atualizador do diário (370)
login de país novo          180      2      1%   18.0  celular em rede móvel (143)
conta nova                   14      3     21%    2.1  conta de fornecedor (8)
backup falhou                 9      4     44%    1.8  janela de manutenção (3)
```

As duas primeiras levaram **45 horas e meia** e acharam três casos. E cada uma tem **uma** causa que responde por quase tudo.

## Consertar a causa

| Causa | Remédio ruim | Remédio bom |
| --- | --- | --- |
| Atualizador do diário | Desligar a regra | Ignorar **aquele** programa, naquela pasta, com aquele fornecedor |
| Celular em rede móvel | Ignorar celulares | Só somar ponto, sem alerta sozinho |
| Conta de fornecedor | Ignorar contas novas | Conferir com o chamado aberto |
| Manutenção | Silenciar à noite | Silenciar **durante** a janela registrada |

Com a primeira exceção, a regra cai de 412 para 42 alertas, e o caso real continua lá.

## Uma exceção bem escrita

```yaml excecao-007.yml
regra: programa sem assinatura
ignorar:
  caminho: C:\Program Files\Diario\atualiza.exe
  hash: 9a0c...
  maquinas: secretaria
motivo: fornecedor não assina; chamado 2231 aberto com eles
dono: equipe do portal
criada: 2026-12-29
vence: 2027-03-29
```

A data de vencimento é o que impede a pilha de exceções de virar um buraco. Venceu? Alguém decide de novo.

## O outro erro

| | Era ataque | Não era |
| --- | --- | --- |
| **Tocou** | Acerto | Alarme falso |
| **Não tocou** | **Silêncio perigoso** | Normal |

O silêncio não aparece em relatório nenhum. Para vê-lo, compare com os incidentes que chegaram **por outro caminho**, como um telefonema, e com os [testes](/conceitos/testar-deteccoes-com-atomic-red-team).

## Uma rotina de meia hora

**Toda sexta-feira**

```fluxo
Pegue a regra que gastou mais horas
Leia dez alertas dela
Qual a causa comum?
Escreva a menor exceção que resolve
Rode os testes: ainda pega o que devia?
Anote quanto caiu
```

- [ ] Fechar um alerta exige escolher o motivo
- [ ] Vejo horas por regra, e não só quantidade
- [ ] Nenhuma exceção sem vencimento
- [ ] Regra com menos de 5% de acerto não acorda ninguém
- [ ] Quem escreve a regra também atende os alertas dela, de vez em quando

> [!nao] Usar “zero alarme falso” como meta
>
> Só uma regra desligada chega a zero. Uma regra para um ataque grave pode errar bastante e valer a pena, desde que venha **pouco**. Compare o custo do engano com o custo de não ver.

> [!atencao] O invasor adora exceções
>
> Uma pasta inteira ignorada é o melhor lugar para se esconder. Escreva a exceção com três condições, e guarde a lista como informação reservada.
