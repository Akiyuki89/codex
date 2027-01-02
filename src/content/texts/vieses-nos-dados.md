> [!definicao]
>
> Um **viés** é um erro que puxa sempre para o **mesmo lado**. Ao contrário do acaso, ele não diminui com mais dados:

$$
\text{erro total} = \text{viés} + \text{acaso} \qquad \text{acaso} \to 0, \;\; \text{viés não}
$$

> [!analogia] Os aviões que voltaram
>
> Na Segunda Guerra, os aviões voltavam com furos nas asas e na cauda. “Vamos reforçar as asas!” O estatístico Abraham Wald discordou: reforcem o **motor**, onde não há furo nenhum. Os aviões atingidos no motor **não voltaram** para serem contados.

```figura
titulo: Mais dados, mesma torta
plano: -40 1040 40 72
altura: 270
eixos: nenhum
controle: v 0 10 6 1
leitura: a verdade é 50. Com viés de {v}, mais dados levam a {50+v}
segmento ambar: 0 50 1000 50
texto ambar: 860 47.5 | a verdade
entre erro: 50+v-60/raiz(x) 50+v+60/raiz(x) 20 1000
segmento erro: 20 50+v 1000 50+v
```

A faixa se fecha com confiança cada vez maior... no lugar errado.

## Quem não está nos dados

**Sobrevivência.** “Largaram a faculdade e ficaram bilionários!” E os milhares que largaram e quebraram? Ninguém os entrevista. Fundos de investimento ruins são fechados e somem do gráfico: a média dos que sobraram fica linda.

**Seleção.** A enquete do jornal ouve quem lê o jornal.

**Não resposta.** “Você está ocupado demais?” Os ocupados não responderam.

**Voluntários.** Quem se inscreve em um estudo sobre exercício já gosta de exercício.

```conta
A sobrevivência, com dez fundos
12, 10, 8, 6, 4, 2, 0, -2, -4, -6 | o rendimento de cada um, em %
\frac{30}{10} = 3\% | a média verdadeira
12, 10, 8, 6, 4 | os cinco piores fecharam e sumiram do gráfico
\frac{40}{5} = 8\% | a média dos que sobraram: quase o triplo
```

## Como se perguntou

- **A pergunta que empurra:** “Você concorda que é importante...?”
- **Vergonha:** as pessoas dizem beber menos e ler mais.
- **Memória:** quem adoeceu lembra de tudo o que comeu. Quem não, esqueceu.
- **Medida torta:** um termômetro 2 °C acima.

## Na cabeça de quem analisa

- **Confirmação:** conferir duas vezes o resultado de que não gostou, e nenhuma o de que gostou.
- **Publicação:** estudos que “deram certo” saem na revista. Os outros ficam na gaveta. Some só os publicados, e todo remédio parece melhor.

## Passo a passo: um viés em números

**Dos clientes, 80% estão satisfeitos. Destes, 5% respondem à pesquisa. Dos insatisfeitos, 20% respondem.**

### 1. Respostas de satisfeitos, em 1000

$800 \cdot 0{,}05 = 40$

### 2. De insatisfeitos

$200 \cdot 0{,}20 = 40$

### 3. A pesquisa mostra

$\frac{40}{80} = 50\%$ de satisfação

### 4. A verdade

$80\%$

```conta
Por que mais dados não ajudam
\frac{0,8 \cdot 0,05}{0,8 \cdot 0,05 + 0,2 \cdot 0,20} = \frac{0,04}{0,08} = 0,5 | satisfeitos entre quem responde: o número de clientes não aparece
0,5 - 0,8 = -0,3 | o viés: 30 pontos para baixo, sempre
\frac{0,98}{\sqrt{80}} \approx 11\% \qquad \frac{0,98}{\sqrt{80\,000}} \approx 0,35\% | só a margem encolhe, de mil para um milhão de clientes
```

Com um milhão de clientes, a pesquisa daria 50,0%, com margem minúscula.

> [!atencao] Algoritmos aprendem o viés
>
> Um sistema treinado com contratações antigas aprende a contratar como antigamente. Um policiamento enviado aonde houve mais registros gera mais registros **lá**. O viés vira regra, e parece neutro porque saiu de um computador.

## Checklist

### 1. Quem ficou de fora, e por quê?

### 2. Quem não respondeu é diferente?

### 3. A pergunta tem uma resposta “certa”?

### 4. O que me faria mudar de ideia?

### 5. Eu teria publicado o resultado contrário?

> [!sim] Se não dá para refazer
>
> Compare a sua amostra com o censo e dê mais [peso](/conceitos/media-ponderada) a quem faltou. Ajuda com idade e região. Não ajuda se, dentro de cada grupo, quem respondeu pensa diferente.

```conta
Dar peso a quem faltou
70\% \text{ jovens na amostra}, \quad 40\% \text{ no censo} | os jovens responderam demais
\text{aprovam: jovens } 60\%,\allowbreak \text{ velhos } 30\% | o resultado dentro de cada grupo
0,7 \cdot 60 + 0,3 \cdot 30 = 51\% | a média crua
0,4 \cdot 60 + 0,6 \cdot 30 = 42\% | com os pesos do censo
```

> [!nao] Viés tem dois sentidos
>
> No [estimador](/conceitos/estimadores), é uma conta: errar em média. Aqui, é um defeito da coleta. O efeito é o mesmo: puxar para um lado.

## Treine

Que viés é?

**1.** “Meu avô fumou e viveu 95 anos.”

> [!resposta] Ver a resposta
>
> **Sobrevivência**: os que morreram cedo não viraram avôs de 95.
>
> Se 5 em cada 100 fumantes chegam lá, só esses 5 aparecem na conversa. Os outros 95 não estão aqui para contar.

**2.** Pesquisa por telefone fixo, às 14h.

> [!resposta] Ver a resposta
>
> Seleção: aposentados e quem trabalha em casa.

**3.** Avaliações de um hotel: muitos 5 e muitos 1, e quase nada no meio.

> [!resposta] Ver a resposta
>
> Voluntários: só escreve quem amou ou odiou.
