> [!definicao]
>
> **Rotular** é anotar a **resposta certa** de cada exemplo. O modelo aprende a imitar os rótulos, com defeitos e tudo. Por isso, a qualidade deles é o **teto** do projeto.

> [!analogia] O concurso de bolos
>
> Três jurados provam o mesmo bolo. Um dá 9, outro dá 5. Quem está certo? Talvez um esteja julgando o **sabor**, e o outro, a **cobertura**. Antes de culpar o bolo ou o jurado, olhe para a **ficha de avaliação**. Se ela só diz “nota de 0 a 10”, a bagunça estava combinada desde o início.

```animacao
concurso-de-bolos-ml
```

## Manual, programática e supervisão fraca

| Jeito | Como é | Bom | Ruim |
| --- | --- | --- | --- |
| **Manual** | Pessoas leem e marcam | Entende o contexto | Caro e lento |
| **Programática** | Uma regra ou o próprio histórico marca | De graça, em massa | Erra sempre do mesmo jeito |
| **Supervisão fraca** | Várias regras imperfeitas votam | Rápida, cobre muito | Exige conferir com uma amostra manual |

O rótulo programático mais comum é o **histórico**: quem cancelou, quem pagou. Cuidado com o que ele mede de verdade. “Chamado marcado como urgente” pode significar “cliente que grita mais”.

Na **supervisão fraca**, cada regra pode votar ou **se abster**:

```py
from collections import Counter

URGENTE, NORMAL, SEM_VOTO = 1, 0, None
regras = [
    lambda t: URGENTE if "parou" in t or "fora do ar" in t else SEM_VOTO,
    lambda t: URGENTE if t.count("!") >= 3 else SEM_VOTO,
    lambda t: NORMAL if "dúvida" in t or "como faço" in t else SEM_VOTO,
    lambda t: NORMAL if "quando puder" in t else SEM_VOTO,
]

def votar(texto):
    votos = [v for r in regras if (v := r(texto.lower())) is not None]
    if not votos:
        return "sem rótulo"
    (campeao, n), *outros = Counter(votos).most_common()
    if outros and outros[0][1] == n:
        return "empate: mandar para uma pessoa"
    return "urgente" if campeao == URGENTE else "normal"

for t in ("O sistema parou!!!", "Dúvida: como faço o relatório?",
          "Parou de imprimir, vejam quando puder", "Quero falar com vocês"):
    print(f"{votar(t):<32} {t}")
```

```text
urgente                          O sistema parou!!!
normal                           Dúvida: como faço o relatório?
empate: mandar para uma pessoa   Parou de imprimir, vejam quando puder
sem rótulo                       Quero falar com vocês
```

O `:=` guarda o voto enquanto testa se ele existe. Ferramentas dessa área vão além do voto e estimam o quanto confiar em cada regra.

## Guia de anotação e discordância entre avaliadores

Um **guia de anotação** responde antes às dúvidas que vão aparecer. O bom guia tem três partes: a definição em uma frase, exemplos **claros** de cada lado e exemplos **difíceis** já decididos.

```text guia-de-urgencia.txt
URGENTE: o cliente não consegue trabalhar agora.
Sim:     "não consigo emitir nota, tenho fila no caixa"
Não:     "o botão está desalinhado"
Difícil: "está lento"            -> só se impede o trabalho
Difícil: "URGENTE!!! troquem a cor" -> não: vale o impacto, e não o tom
```

Para saber se funciona, dê os **mesmos** itens a duas pessoas e meça a concordância. A porcentagem simples engana: se 90% dos casos são normais, duas pessoas que marcam “normal” sem ler concordam em quase tudo. O **kappa de Cohen** desconta a sorte:

```text
kappa = (concordância vista − concordância por sorte) ÷ (1 − concordância por sorte)
```

```py
import numpy as np
from sklearn.metrics import cohen_kappa_score

ana = np.array([1] * 6 + [0] * 4 + [1] * 4 + [0] * 86)
bia = np.array([1] * 6 + [1] * 4 + [0] * 4 + [0] * 86)
print("concordam em:", (ana == bia).mean())
sorte = ana.mean() * bia.mean() + (1 - ana.mean()) * (1 - bia.mean())
print("por sorte já seria:", round(sorte, 2))
print("kappa:", round(cohen_kappa_score(ana, bia), 2))
```

```text
concordam em: 0.92
por sorte já seria: 0.82
kappa: 0.56
```

Os 92% impressionam. O kappa mostra que, nos casos que importam, elas discordam bastante: das 14 vezes em que alguém disse “urgente”, só 6 foram consenso.

Não há corte universal para “kappa bom”. Use para **comparar** versões do guia. E leia as discordâncias uma a uma: cada uma aponta uma regra que falta.

## Ruído, rótulos ausentes e censura

**Ruído** é rótulo errado. Um pouco, espalhado ao acaso, o modelo aguenta. O perigoso é o **sistemático**: um anotador que marca tudo de um cliente como urgente ensina ao modelo que aquele cliente é urgente.

**Rótulo ausente** não é rótulo negativo. “Ninguém marcou como fraude” pode querer dizer “ninguém olhou”. Trate como **desconhecido**.

**Censura** é quando o desfecho **ainda não teve tempo** de acontecer. O cliente que entrou ontem e “não cancelou” não é um cliente fiel. A análise que sabe usar esses casos sem mentir é a [de sobrevivência](/conceitos/analise-de-sobrevivencia).

| Situação | O que você sabe |
| --- | --- |
| Observado até o fim, não cancelou | Negativo |
| Observado só pela metade | **Censurado** |
| Ninguém verificou | **Ausente** |

> [!sim] Reserve casos com gabarito
>
> Misture alguns itens já resolvidos por um especialista. Eles mostram, cedo, quem entendeu o guia e quem precisa de ajuda.

> [!nao] Resolver discordância no grito
>
> Se a pessoa mais antiga sempre vence, você perde o aviso de que o guia é ambíguo.

> [!atencao] O teto é humano
>
> Se dois especialistas concordam em 85% dos casos, um modelo com 95% de “acerto” está imitando os hábitos de **um** deles. Meça a concordância entre pessoas antes de definir a meta do modelo.
