> [!definicao]
>
> A **Performance Max** (PMax) é uma campanha em que **você dá o objetivo e o material**, e o Google escolhe onde, quando e para quem mostrar. O **Shopping** é o anúncio com **foto, preço e nome da loja**, montado a partir do seu catálogo.

> [!analogia] O robô aspirador
>
> Ele limpa a casa sozinho, e bem. Mas, se você deixou meia, fio e brinquedo no chão, ele engasga na primeira volta. Se a porta do banheiro ficou aberta, ele também vai lá. O robô não é preguiça: ele troca o trabalho de **varrer** pelo de **arrumar antes e conferir depois**.

```animacao
robo-aspirador-trafego
```

## O catálogo vem primeiro

Os dois usam o **Merchant Center**, onde fica a lista dos seus produtos. Cada um precisa de código, título, descrição, preço, disponibilidade, link, foto e, quando existir, o código de barras.

```csv produtos.csv
id,title,price,availability,link,image_link
CAFE-250,Café em grãos torra média 250 g,45.00 BRL,in_stock,https://loja.example/cafe-250,https://loja.example/i/cafe-250.jpg
COADOR-1,Coador,39.90 BRL,in_stock,https://loja.example/coador,https://loja.example/i/coador.jpg
CANECA-3,Caneca esmaltada azul 300 ml,59.90,in_stock,https://loja.example/caneca,
```

No Shopping, **você não escolhe palavras-chave**. O Google lê o título do produto. “Coador” concorre com o mundo inteiro. “Coador de pano com cabo de madeira, tamanho G” encontra quem quer aquele.

Um conferidor pequeno evita a reprovação em massa:

```js conferir-feed.mjs
import { readFileSync } from 'node:fs'

const [cabecalho, ...linhas] = readFileSync('produtos.csv', 'utf8').trim().split('\n')
const colunas = cabecalho.split(',')

for (const linha of linhas) {
  const p = Object.fromEntries(linha.split(',').map((v, i) => [colunas[i], v]))
  const problemas = []
  if (p.title.length < 15) problemas.push('título curto')
  if (!/^\d+\.\d{2} [A-Z]{3}$/.test(p.price)) problemas.push('preço sem moeda')
  if (!p.image_link) problemas.push('sem foto')
  console.log(p.id.padEnd(9), problemas.join(', ') || 'certo')
}
```

```bash
node conferir-feed.mjs
```

```text
CAFE-250  certo
COADOR-1  título curto
CANECA-3  preço sem moeda, sem foto
```

O preço do catálogo precisa ser **igual ao da página**. Diferença reprova o produto e, repetida, a conta.

## Shopping ou PMax?

| | Shopping padrão | Performance Max |
| --- | --- | --- |
| Onde aparece | Busca e aba de compras | Também YouTube, Gmail, Discover, Maps, sites |
| Seu controle | Maior | Menor |
| Precisa de | Catálogo | Catálogo **e** textos, fotos, vídeos |
| Bom para | Começar e entender | Crescer com a medição pronta |

## Os controles da PMax

Ela já foi uma caixa-preta fechada. Em 27/12/2026, oferece:

- **palavras negativas** na campanha, até 10.000, válidas para Pesquisa e Shopping;
- **exclusão de marcas**, para ela não gastar com quem busca o seu próprio nome;
- **sinais de público** e **temas de pesquisa**: são dicas de por onde começar, e não limites;
- relatório por produto, por peça e por canal.

## Quando usar

> [!sim] Loja com catálogo, vendas constantes e medição certa
>
> A automação tem com quem aprender.

> [!nao] Conta nova, com cinco vendas por mês
>
> Comece pela Pesquisa ou pelo Shopping padrão.

> [!nao] Conversão marcada como “visita à página”
>
> Ela vai trazer milhares de visitas, e nenhuma compra. O sistema fez o que você [pediu](/conceitos/conversoes-primarias-e-secundarias).

## O erro mais comum

Comemorar o ROAS da PMax sem excluir a marca. Parte das vendas é de gente que digitou **o nome da loja** e compraria de qualquer jeito. Exclua a marca, espere duas semanas e veja o que sobra.

> [!atencao] Alimente com o que ela não sabe
>
> O sistema vê a venda, e não a margem. Separe produtos muito lucrativos e pouco lucrativos em campanhas diferentes, com metas diferentes. É a informação mais valiosa que você tem para dar a ele.
