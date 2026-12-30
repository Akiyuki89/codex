> [!definicao]
>
> **Calcular um risco** é estimar com que frequência algo ruim acontece e quanto custa quando acontece. **Tratar** é decidir o que fazer a respeito. O básico, com a matriz de cores, está em [ameaça, vulnerabilidade e risco](/conceitos/ameaca-vulnerabilidade-e-risco). Aqui, o passo seguinte: números que ajudam a **escolher**.

> [!analogia] Levar ou não o guarda-chuva dos outros
>
> Você cuida de vinte crianças em um passeio. “Pode chover” não ajuda. “Em três de cada dez dias assim, chove; molhadas, perdemos a tarde e oito ficam resfriadas” ajuda. Aí você compara: vinte capas custam tanto, o ônibus fechado, tanto. Ninguém precisou **prever** a chuva.

```animacao
passeio-com-chuva
```

## Escrever o risco direito

| Ruim | Bom |
| --- | --- |
| “hackers” | “alguém entra com a senha de um professor e altera notas” |
| “servidor velho” | “o servidor da cantina para no horário do almoço” |

A forma: **alguém ou algo** faz **isto**, e **perdemos aquilo**. Sem o terceiro pedaço, não dá para calcular.

## Faixas, e não palpites

“Quanto custaria?” Ninguém sabe. “Menos de 5 mil?” Não. “Mais de 300 mil?” Improvável. Pronto, você tem uma faixa. As da escola:

```text riscos.csv
nome,vezes_por_ano,menor,provavel,maior
Senha de professor roubada,1.5,2000,8000,40000
Ransomware nos servidores,0.15,60000,180000,900000
Vazamento no fornecedor do portal,0.1,20000,120000,700000
Portal fora do ar na matrícula,0.5,5000,15000,60000
```

`0.15` vezes por ano quer dizer: mais ou menos uma vez a cada sete anos. De onde vieram? Dos próprios chamados, de relatórios do setor e da experiência de quem opera. Escreva a fonte ao lado.

## Dez mil anos em um segundo

```py simula.py
import csv
import math
import random
import sys

def quantas(media):                                # sorteio de Poisson
    limite, k, p = math.exp(-media), 0, 1.0
    while (p := p * random.random()) > limite:
        k += 1
    return k

def anos(riscos, n=10_000):
    random.seed(2026)
    return sorted(
        sum(random.triangular(float(r["menor"]), float(r["maior"]), float(r["provavel"]))
            for r in riscos for _ in range(quantas(float(r["vezes_por_ano"]))))
        for _ in range(n))

def reais(v):
    return f"R$ {v:>9,.0f}".replace(",", ".")

if __name__ == "__main__":
    riscos = list(csv.DictReader(open("riscos.csv")))
    for r in riscos:
        a = anos([r])
        print(f"{r['nome']:<34} média {reais(sum(a) / len(a))}   1 ano em 20: {reais(a[9500])}")
    tudo = anos(riscos)
    print(f"{'TUDO JUNTO':<34} média {reais(sum(tudo) / len(tudo))}   1 ano em 20: {reais(tudo[9500])}")
```

O resultado:

```text saída
Senha de professor roubada         média R$    24.475   1 ano em 20: R$    68.008
Ransomware nos servidores          média R$    55.027   1 ano em 20: R$   453.134
Vazamento no fornecedor do portal  média R$    27.692   1 ano em 20: R$   254.948
Portal fora do ar na matrícula     média R$    12.946   1 ano em 20: R$    54.060
TUDO JUNTO                         média R$   120.982   1 ano em 20: R$   571.627
```

Duas leituras diferentes:

- A **média** serve para comparar gastos.
- O **ano ruim** (um em cada vinte) serve para perguntar: *sobreviveríamos?*

O ransomware quase nunca acontece, e no ano em que acontece leva mais que todo o resto. É esse o risco que fecha empresas.

## As quatro saídas

| Saída | Na escola |
| --- | --- |
| **reduzir** | cópias que não se apagam: o estrago cai |
| **passar** parte | [seguro](/conceitos/seguro-cibernetico) ou contrato |
| **evitar** | parar de guardar aquele dado |
| **aceitar** | sabemos, e seguimos assim, por escrito |

“Ignorar” não está na lista. É aceitar sem coragem de assinar.

## Comparar duas propostas

A escola tem 40 mil reais. Proposta A: cópias que não se apagam e restauração treinada. Proposta B: segundo fator para todos os professores. Refazemos a conta com a faixa que cada uma mudaria:

```py compara.py
import csv

from simula import anos, reais

base = list(csv.DictReader(open("riscos.csv")))

def muda(nome, **novo):
    return [{**r, **novo} if r["nome"].startswith(nome) else r for r in base]

cenarios = {
    "hoje": base,
    "A: cópias e treino": muda("Ransomware", menor=10000, provavel=40000, maior=200000),
    "B: segundo fator": muda("Senha", vezes_por_ano=0.2),
}
for nome, riscos in cenarios.items():
    a = anos(riscos)
    print(f"{nome:<20} média {reais(sum(a) / len(a))}   1 ano em 20: {reais(a[9500])}")
```

O resultado:

```text saída
hoje                 média R$   120.982   1 ano em 20: R$   571.627
A: cópias e treino   média R$    78.182   1 ano em 20: R$   303.903
B: segundo fator     média R$   100.282   1 ano em 20: R$   541.334
```

VERCOMP

## O registro

```text registro.md
R2  Ransomware para os servidores                      Dono: Marta
Hoje        média de 57 mil por ano; ano ruim, 541 mil
Decisão     REDUZIR: proposta A, 40 mil, até março
Depois      sobra um risco menor; reavaliar em abril
Assinado    Marta, 2026-12-30
```

O dono de um risco é quem tem **poder e dinheiro** para tratá-lo. Quase nunca é a pessoa de TI.

- [ ] Risco escrito como acontecimento, com perda
- [ ] Faixas com a fonte anotada
- [ ] Ano ruim mostrado junto da média
- [ ] Uma das quatro saídas, assinada
- [ ] Revisão marcada

> [!nao] Precisão de mentira
>
> “R$ 57.312,48 por ano” esconde que tudo veio de estimativas. Arredonde e mostre a faixa. O valor está em **comparar**, e não na casa decimal.

> [!atencao] Calibre com o passado
>
> Pegue algo que já aconteceu, como as quedas do ano passado, e veja se a sua faixa conteria o valor real. Se não, alargue as faixas.
