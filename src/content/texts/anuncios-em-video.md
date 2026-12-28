> [!definicao]
>
> **Anúncios em vídeo** aparecem antes, durante ou ao lado de outro conteúdo. Eles ocupam **atenção e tempo**, que são recursos raros. Por isso, costumam servir para **apresentar e convencer**, com a venda vindo depois.

> [!analogia] O trailer do cinema
>
> Ninguém compra o ingresso **durante** o trailer. A pessoa sai da sala com uma cena na cabeça, comenta no jantar e compra na semana seguinte. O estúdio não reclama que “o trailer teve zero vendas”. Ele olha a **fila da estreia**.

```animacao
trailer-do-cinema-trafego
```

## O papel vem primeiro

| Papel | Duração que combina | Cobre |
| --- | --- | --- |
| **Lembrar** | 6 a 15 segundos | Alcance e frequência |
| **Explicar** | 30 a 90 segundos | Quem assiste até o fim |
| **Vender** | 15 a 45 segundos, com oferta | CPA |

Um vídeo só não faz os três. O que explica bem é longo demais para lembrar.

## Os números do vídeo

| Sigla | Conta | Pergunta |
| --- | --- | --- |
| **VTR** (*view-through rate*) | Visualizações ÷ impressões | Seguram a atenção? |
| **CPV** (*cost per view*) | Verba ÷ visualizações | Quanto custou cada um? |
| **Conclusão** | Assistiram tudo ÷ começaram | A história aguenta? |

Cuidado: **“visualização” muda de lugar para lugar.** Em uma rede são 2 segundos, em outra são 30. Comparar CPV de duas plataformas é comparar metros com pés.

```js video.mjs
const curva = { 0: 10_000, 5: 5_200, 15: 3_100, 30: 1_900, 45: 1_700 }
const pontos = Object.entries(curva)

for (let i = 1; i < pontos.length; i++) {
  const [de, antes] = pontos[i - 1]
  const [ate, agora] = pontos[i]
  const saiu = Math.round((1 - agora / antes) * 100)
  console.log(`${de}s a ${ate}s:`.padEnd(12), `saíram ${saiu}%`)
}
```

```bash
node video.mjs
```

```text
0s a 5s:     saíram 48%
5s a 15s:    saíram 40%
15s a 30s:   saíram 39%
30s a 45s:   saíram 11%
```

A **curva de retenção** aponta o segundo exato do problema. Aqui, metade foi embora nos cinco primeiros. Regravar o final não adianta nada.

## Os primeiros cinco segundos

- Comece **no meio da cena**, e não na vinheta.
- Mostre o produto ou o problema logo.
- Diga o nome da marca cedo, de um jeito natural. Quem pular leva pelo menos isso.
- Faça funcionar **sem som**, com legenda e texto grande.

## Como saber se funcionou

O clique é pequeno e engana. Procure o efeito em volta:

- **Buscas pelo nome** da loja antes, durante e depois.
- Visitas diretas e cadastros nas regiões que receberam o vídeo, contra as que **não** receberam.
- **Pesquisa de lembrança** (*brand lift*): a plataforma pergunta a quem viu e a quem não viu se conhece a marca. Exige verba mínima.
- Vendas totais da loja, e não só as do painel.

A comparação entre regiões é um [teste de incrementalidade](/conceitos/incrementalidade), e é a mais convincente.

## Onde

- [YouTube](/conceitos/youtube-ads): o maior e mais acessível.
- [TV conectada e streaming](/conceitos/ctv-e-streaming): a tela grande da sala.
- [Twitch](/conceitos/twitch-ads): ao vivo, com criadores.
- Redes sociais: vídeo curto, com [outra linguagem](/conceitos/tiktok-ads).

## Quando usar

> [!sim] O canal que captura procura parou de crescer
>
> É hora de criar gente nova procurando.

> [!sim] Produto que precisa ser visto funcionando
>
> Dez segundos valem uma página de texto.

> [!nao] A loja precisa de vendas nesta semana
>
> Vídeo de apresentação é plantio. Use busca e *remarketing*.

## O erro mais comum

Fazer **um** vídeo caro e apostar tudo nele. Grave três aberturas diferentes para o mesmo miolo. A abertura decide metade do resultado e custa quase nada para trocar.

> [!atencao] Marque o dia em que ligou
>
> Anote no gráfico de vendas o começo e o fim de cada campanha de vídeo. Daqui a três meses, alguém vai perguntar “o que foi aquele aumento em agosto?”, e a resposta precisa existir.
