> [!definicao]
>
> A **Criteo** é uma plataforma de anúncios para **lojas**. Ela ficou conhecida pelo **remarketing dinâmico**: o anúncio que mostra **exatamente o produto que você viu**, em outro site.

> [!analogia] O garçom que lembra
>
> “Semana passada você olhou a torta de limão. **Ainda tem**, e saiu agora do forno.” Gentil e útil. O colega dele também lembra, mas não olha a vitrine: oferece a torta que **acabou às onze**. Depois oferece de novo, com você na **última garfada**. Lembrar é metade do trabalho. A outra metade é saber o que tem e o que a pessoa já comeu.

```animacao
garcom-que-lembra-trafego
```

## As três peças

| Peça | Para quê |
| --- | --- |
| **Catálogo** | Nome, foto, preço e estoque de cada produto |
| **Eventos** | Viu produto, pôs no carrinho, comprou |
| **Regra** | Quem ver, por quanto tempo, quantas vezes |

Se o estoque atrasa um dia, o anúncio mostra o que **já acabou**. Se o evento de compra falha, ele oferece o que a pessoa **já levou**.

## Escolher o produto

A ideia, em miniatura, com as três proteções que separam lembrança de perseguição:

```ts escolher.ts
type Visita = { produto: string; diasAtras: number; carrinho?: boolean; comprou?: boolean }
const estoque: Record<string, number> = { coador: 12, caneca: 0, moedor: 3, chaleira: 5 }

function escolher(visitas: Visita[], anunciosVistos: number) {
  if (anunciosVistos >= 5) return 'descansar: já viu 5 vezes'
  const comprados = new Set(visitas.filter((v) => v.comprou).map((v) => v.produto))
  const [melhor] = visitas
    .filter((v) => !comprados.has(v.produto) && v.diasAtras <= 14 && estoque[v.produto] > 0)
    .sort((a, b) => Number(!!b.carrinho) - Number(!!a.carrinho) || a.diasAtras - b.diasAtras)
  return melhor?.produto ?? 'nada: melhor não mostrar'
}

const ana: Visita[] = [
  { produto: 'caneca', diasAtras: 1 },
  { produto: 'chaleira', diasAtras: 2 },
  { produto: 'moedor', diasAtras: 6, carrinho: true },
]
console.log('Ana:', escolher(ana, 1))
console.log('Ana, depois de 5:', escolher(ana, 5))
console.log('Rui:', escolher([{ produto: 'coador', diasAtras: 3, comprou: true }], 0))
```

```bash
node escolher.ts
```

```text
Ana: moedor
Ana, depois de 5: descansar: já viu 5 vezes
Rui: nada: melhor não mostrar
```

A caneca foi a última que Ana viu, e está sem estoque. O moedor venceu a chaleira porque chegou ao **carrinho**. Rui já comprou, e o silêncio é a melhor resposta.

## Além do remarketing

A empresa hoje se apresenta como plataforma de **mídia para o comércio**: busca compradores novos com perfil parecido, vende anúncios dentro de lojas de varejo ([retail media](/conceitos/outras-categorias-de-trafego)) e lançou o **Criteo GO**, em que a própria loja monta a campanha. Em março de 2026, esse autoatendimento valia para Estados Unidos e Reino Unido, com outros países prometidos. No Brasil, confirme com a equipe deles.

## Ou uma ferramenta que você já tem?

| Sua situação | Comece com |
| --- | --- |
| Até alguns milhares de visitas por mês | [Remarketing](/conceitos/remarketing) da Meta e do Google |
| Catálogo de centenas de produtos, muita visita | Teste a Criteo contra eles |
| Poucos produtos | Uma peça bem-feita resolve |

As plataformas grandes também fazem anúncio de catálogo. A Criteo precisa **ganhar delas** no seu teste.

## A pergunta que importa

Quem pôs o moedor no carrinho talvez voltasse sozinho. Se voltasse, o anúncio não vendeu nada: **cobrou pedágio**. Peça um teste com um grupo que não vê o anúncio e compare as compras dos dois. O método está em [incrementalidade](/conceitos/incrementalidade).

## Quando usar

> [!sim] Muita gente vê e poucos compram
>
> E a margem paga mais um clique.

> [!nao] Produto íntimo ou de saúde
>
> Mostrar o que a pessoa viu, num computador da família, é uma indiscrição séria.

## O erro mais comum

Janela de 90 dias sem limite de vezes. O tênis persegue a pessoa por três meses, ela compra outro e **pega raiva da marca**.

> [!atencao] Só com permissão
>
> O remarketing depende de *cookies* e códigos de publicidade. Quem recusou não entra. Pergunte ao fornecedor como a [escolha da pessoa](/conceitos/lgpd-no-trafego-pago) chega até ele, e teste recusando.
