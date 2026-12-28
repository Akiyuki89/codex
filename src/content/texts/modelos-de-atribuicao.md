> [!definicao]
>
> **Atribuição** é a **regra que decide qual anúncio recebe o crédito** por uma venda. Um **modelo de atribuição** é uma dessas regras.

> [!analogia] A jogada do gol
>
> O goleiro lançou, o lateral cruzou, o centroavante empurrou para a rede. Quem fez o gol? O placar diz: **o centroavante**. A torcida lembra do cruzamento. O técnico sabe que, sem o lançamento, nada disso existia. Se ele demitir quem “não fez gol”, na próxima partida **ninguém cruza a bola**.

```animacao
jogada-do-gol-trafego
```

## Uma venda, quatro respostas

Uma cliente viu um vídeo no TikTok, voltou por um post no Instagram, abriu o boletim por e-mail e, no fim, buscou o nome da loja no Google. Comprou R$ 200.

```ts modelos.ts
const caminho = ['tiktok', 'instagram', 'email', 'google-marca']
const venda = 200

const pesos: Record<string, (i: number, n: number) => number> = {
  'primeiro contato': (i) => (i === 0 ? 1 : 0),
  'último contato': (i, n) => (i === n - 1 ? 1 : 0),
  'linear': (_, n) => 1 / n,
  'por posição': (i, n) => (i === 0 || i === n - 1 ? 0.4 : 0.2 / (n - 2)),
}

for (const [modelo, peso] of Object.entries(pesos)) {
  const partes = caminho.map((canal, i) => `${canal} ${(venda * peso(i, caminho.length)).toFixed(0)}`)
  console.log(modelo.padEnd(17), partes.join(' | '))
}
```

```bash
node modelos.ts
```

```text
primeiro contato  tiktok 200 | instagram 0 | email 0 | google-marca 0
último contato    tiktok 0 | instagram 0 | email 0 | google-marca 200
linear            tiktok 50 | instagram 50 | email 50 | google-marca 50
por posição       tiktok 80 | instagram 20 | email 20 | google-marca 80
```

As quatro linhas falam da **mesma** compra. O caixa recebeu R$ 200 em todas.

## Os modelos

| Modelo | Quem ganha | Tende a favorecer |
| --- | --- | --- |
| **Último contato** | O último clique | Busca pelo nome da loja, *remarketing* |
| **Primeiro contato** | O primeiro clique | Vídeo e redes sociais |
| **Linear** | Todos, por igual | Quem aparece muitas vezes |
| **Por posição** | Primeiro e último levam mais | As pontas |
| **Baseado em dados** | O que os dados da conta indicam | Depende da conta |

No Google Ads e no GA4 restaram, em 27/12/2026, o **baseado em dados** e versões do **último clique**. Os demais saíram em 2023. Você ainda pode calculá-los no seu banco.

O modelo baseado em dados compara os caminhos que venderam com os que não venderam e estima o peso de cada contato. Ele costuma ser melhor do que uma regra fixa. Continua sendo a plataforma julgando a si mesma, com o que **ela** enxerga.

## A janela

Todo modelo tem um prazo. Na Meta, o padrão conta compras até **7 dias depois do clique** ou **1 dia depois da visualização**. No Google Ads, o padrão é 30 dias depois do clique. Mudar a janela muda o número de vendas do relatório, sem mudar uma venda sequer.

**Clique** e **visualização** também não são iguais. Quem viu o anúncio passando e comprou no dia seguinte talvez comprasse de qualquer jeito.

## O que guardar no seu banco

- O **primeiro** contato, para saber o que apresenta a loja.
- O **último** antes da compra, para saber o que fecha.
- A **lista** dos contatos, se houver permissão e prazo definido.

Assim você troca de modelo sem perder o passado. Como gravar está em [identificadores próprios](/conceitos/identificadores-proprios).

## Quando usar qual

> [!sim] Dia a dia, dentro de um canal
>
> O modelo da própria plataforma serve para comparar duas campanhas **dela**.

> [!sim] Entre canais
>
> Uma regra sua, igual para todos, sobre os pedidos do banco.

> [!nao] Decidir cortar um canal
>
> A atribuição não diz o que aconteceria **sem** ele. Isso é [incrementalidade](/conceitos/incrementalidade).

## O erro mais comum

Cortar as redes sociais porque “não vendem” no último clique. Duas semanas depois, as buscas pelo nome da loja caem. Era ali que as pessoas a conheciam.

> [!atencao] Pergunte ao cliente
>
> Um campo opcional na compra, “como você nos conheceu?”, custa nada. A memória das pessoas falha, mas ela conta o que nenhum pixel vê: a amiga, o podcast, o cartaz da padaria.
