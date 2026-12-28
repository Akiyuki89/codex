> [!definicao]
>
> **Segmentar por comportamento** é agrupar pelo que a pessoa **fez**. **Por jornada**, é usar isso para saber **em que etapa ela está** e o que faz sentido dizer agora.

> [!analogia] O primeiro encontro
>
> No primeiro café, ele pergunta do trabalho dela, dos filmes, da infância. Normal. Se ele abrir a caixinha do **anel** ali, na primeira xícara, ela pega a bolsa. O anel não é ruim. É **cedo**. E perguntar “você vem sempre aqui?” depois de dez anos de casado também assusta. A frase certa depende do **ponto da história**.

```animacao
primeiro-encontro-trafego
```

## Etapas de uma loja

| Etapa | Sinal | Fale de | Peça |
| --- | --- | --- | --- |
| **Desconhecido** | Nenhum | O problema: café amargo | Assistir, visitar |
| **Curioso** | Leu ou viu o produto | Como funciona, comparação | Ver o kit |
| **Interessado** | Pôs no carrinho | Dúvidas: frete, troca, prazo | Terminar |
| **Cliente novo** | Primeira compra | Como preparar | Usar bem |
| **Cliente frequente** | Duas ou mais | Novidade, reposição | Voltar |
| **Sumido** | 90 dias sem comprar | O que mudou | Contar o motivo ou voltar |

As três primeiras são o [funil](/conceitos/funil-de-conversao). As outras são o que quase toda empresa **esquece**, porque o anúncio “já funcionou”.

## Calcular a etapa

A regra vem do mais adiantado para o menos. A primeira que servir decide, então ninguém fica em duas etapas:

```js jornada.mjs
const dia = 86_400_000
const hoje = Date.parse('2026-12-27')
const ha = (data) => Math.floor((hoje - Date.parse(data)) / dia)

function etapa(p) {
  if (p.compras.length) {
    if (ha(p.compras.at(-1)) > 90) return 'sumido'
    return p.compras.length > 1 ? 'frequente' : 'cliente novo'
  }
  if (p.eventos.includes('add_to_cart')) return 'interessado'
  return p.eventos.includes('view_item') ? 'curioso' : 'desconhecido'
}

const pessoas = [
  { nome: 'Ana', eventos: ['view_item'], compras: [] },
  { nome: 'Rui', eventos: ['view_item', 'add_to_cart'], compras: [] },
  { nome: 'Lia', eventos: ['add_to_cart'], compras: ['2026-12-10'] },
  { nome: 'Edu', eventos: ['view_item'], compras: ['2026-05-02', '2026-08-01'] },
  { nome: 'Bia', eventos: [], compras: ['2026-11-02', '2026-12-05'] },
]
for (const p of pessoas) console.log(p.nome, etapa(p))
```

```bash
node jornada.mjs
```

```text
Ana curioso
Rui interessado
Lia cliente novo
Edu sumido
Bia frequente
```

Lia tem um `add_to_cart` antigo. Sem a ordem certa, ela receberia “esqueceu o carrinho?” **depois de comprar**.

## O quê e por quê

Duas pessoas compram o mesmo moedor:

| | Preferência (o quê) | Motivação (por quê) |
| --- | --- | --- |
| Ana | Moedor manual, torra clara | Gosta do ritual da manhã |
| Rui | Moedor manual, torra clara | Quer gastar menos do que na cafeteria |

O anúncio da Ana mostra a manhã com calma. O do Rui mostra a **conta do mês**. A preferência aparece nos dados. A motivação, você descobre **perguntando**: uma pergunta depois da compra, três conversas por mês, os comentários.

## Tempo faz parte do sinal

Quem viu o moedor **ontem** e quem viu há **oito meses** fizeram a mesma coisa e não são iguais. Dê validade a cada sinal, conforme o seu produto:

- café: 15 dias;
- moedor: 60 dias;
- reforma da cozinha: vários meses.

## Quando usar

> [!sim] Ciclos longos ou compra repetida
>
> A mensagem muda bastante entre as etapas.

> [!nao] Produto de uma visita só, com pouca verba
>
> Duas etapas bastam: não comprou e comprou.

## O erro mais comum

Tratar todo sinal como **interesse**. Abrir a página de troca três vezes é comportamento intenso, e a pessoa está **irritada**. Olhe qual evento foi, antes de contar quantos.

> [!atencao] Não mostre que sabe demais
>
> “Vimos que você olhou o moedor às 23h12” é verdade e dá medo. “Ainda pensando no moedor? Veja como limpar” usa o mesmo dado e ajuda. Se a frase soaria estranha dita por um vendedor na loja, mude.
