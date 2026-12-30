> [!definicao]
>
> A **revisão pós-incidente** é a conversa, dias depois, sobre o que o incidente mostrou. **Sem procurar culpados** quer dizer partir de uma ideia: as pessoas fizeram o que **parecia certo** com o que sabiam. Se deu errado, o que se conserta é a situação.

> [!analogia] O degrau da escada
>
> A visita tropeçou. “Olha por onde anda!” Na semana seguinte, o avô tropeçou. Depois, o carteiro. Alguém enfim mediu: aquele degrau é **dois centímetros** mais alto. Três pessoas distraídas, ou uma escada torta? Lixaram o degrau, e ninguém mais tropeçou.

```animacao
degrau-da-escada
```

## Por que a culpa custa caro

A Lia percebeu que sumiam mensagens e ligou em meia hora. Imagine que, na revisão, ela seja repreendida por repetir a senha. Da próxima vez, ela, e todos que viram, vão **pensar duas vezes** antes de ligar. O maior recurso de detecção da escola acabou de se calar.

Isso não apaga a responsabilidade. Quem age de **má-fé** é tratado por outro caminho, com RH e jurídico. A revisão cuida de todo o resto, que é quase tudo.

## Uma hora

| Tempo | O quê |
| --- | --- |
| 5 min | combinado: sem culpados, falamos de situações |
| 15 min | ler a [linha do tempo](/conceitos/linha-do-tempo-do-ataque) juntos e corrigir |
| 15 min | o que ajudou? o que atrapalhou? **onde demos sorte?** |
| 15 min | por que foi possível? |
| 10 min | três mudanças, com dono e data |

Faça entre três e dez dias depois. Antes, estão exaustos. Depois, já esqueceram. Quem conduz não deve ser quem coordenou o incidente.

## Trocar a pergunta

| Fecha a conversa | Abre |
| --- | --- |
| “Por que você clicou?” | “O que fez a mensagem parecer normal?” |
| “Por que não viram o alerta?” | “Quantos alertas chegaram naquela hora?” |
| “Quem deixou essa porta aberta?” | “Como a gente saberia que ela estava aberta?” |
| “Isso não podia acontecer” | “O que teria impedido?” |

## Cavar com vários porquês

Começa com “a senha da Lia vazou”. Uma corrente só de porquês chega a **uma** causa. Incidentes têm várias. Abra em galhos:

```ramos
1.840 matrículas copiadas
A senha era conhecida: repetida em outro site
Só a senha bastava: a conta não tinha segundo fator
Ninguém viu a entrada: não há alerta para país novo
Uma conta exporta tudo: a secretaria só precisa de uma turma por vez
Demorou 5 horas: a regra de e-mail escondeu os avisos
```

Qualquer galho cortado teria mudado o final. E só **um** deles fala da senha dela.

## Que mudança escolher?

As ações não valem o mesmo. Da mais forte à mais fraca:

1. **Eliminar**: a exportação completa deixa de existir.
2. **Impedir**: segundo fator obrigatório.
3. **Limitar**: no máximo 60 fichas por vez.
4. **Avisar**: alerta de exportação grande.
5. **Lembrar**: treinamento, cartaz, “mais atenção”.

Quando a lista só tem itens do nível 5, a revisão falhou.

```text mudancas.csv
mudanca,forca,dono,data,como_saber
segundo fator para todas as contas,2,Eva,2027-01-15,relatório mostra 100%
exportação limitada a uma turma,1,Leo,2027-01-22,teste automático tenta exportar tudo e falha
alerta de entrada de outro país,4,Leo,2027-01-12,simulação toca em 5 minutos
```

A última coluna é a que falta em quase todas: **como saber** que funcionou.

## Um mês depois

```py cobrar.py
import csv
from datetime import date

HOJE, FEITAS = date(2027, 1, 20), {"alerta de entrada de outro país"}

for m in sorted(csv.DictReader(open("mudancas.csv")), key=lambda m: m["data"]):
    atraso = (HOJE - date.fromisoformat(m["data"])).days
    estado = "feita" if m["mudanca"] in FEITAS else f"ATRASADA {atraso} dias" if atraso > 0 else "no prazo"
    print(f"{estado:<17} {m['mudanca']} ({m['dono']})")
```

O resultado:

```text saída
feita             alerta de entrada de outro país (Leo)
ATRASADA 5 dias   segundo fator para todas as contas (Eva)
no prazo          exportação limitada a uma turma (Leo)
```

Atrasou? Pergunte o que está impedindo, com a mesma gentileza da reunião.

## Contar

Escreva uma página que alguém de fora entenda, e espalhe. Tire nomes de pessoas. As outras áreas aprendem de graça, e quem ligou cedo vê que valeu a pena.

- [ ] O que houve, em três frases
- [ ] O que nos ajudou
- [ ] O que vai mudar, e quando
- [ ] Um agradecimento a quem avisou

> [!nao] “Causa: erro humano”
>
> Se o relatório termina aí, ele parou cedo. Pessoas erram todos os dias. A pergunta é por que **desta vez** o erro bastou.

> [!atencao] Reveja também os quase
>
> O e-mail falso que alguém reconheceu, o backup que falhou e foi visto a tempo. A lição é a mesma, e ninguém está machucado.
