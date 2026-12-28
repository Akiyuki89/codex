> [!definicao]
>
> **Publicidade nativa** (*native ads*) é o anúncio **com a forma do lugar em que aparece**: um título e uma foto no fim da notícia, um texto patrocinado no portal. Ele vem identificado como publicidade.

> [!analogia] A revista da sala de espera
>
> No dentista, você folheia uma revista e para em “Por que o pão caseiro murcha no segundo dia”. É interessante. No rodapé: **conteúdo patrocinado**, de uma marca de fermento. Você leu porque ensinava algo. Se o texto fosse só “COMPRE FERMENTO”, teria virado a página.

```animacao
revista-da-sala-de-espera-trafego
```

## O caminho

**Da notícia à loja**

```fluxo
A pessoa termina de ler uma notícia.
Vê um título e uma foto, com o aviso de patrocinado.
Chega a um texto que explica o problema.
O texto apresenta o produto, com clareza.
Ela vai para a loja, já entendendo o que é.
```

O texto do meio se chama **advertorial** ou *prelander*. Ele existe porque ninguém passa de “guerra comercial derruba bolsa” direto para “comprar coador”.

## Escrever um advertorial honesto

| Faça | Não faça |
| --- | --- |
| Avise no topo: “conteúdo publicitário” | Fingir que é reportagem |
| Assine com o nome da empresa | Inventar jornalista ou médico |
| Ensine algo que sirve mesmo sem comprar | Só enrolar até o botão |
| Mostre limites: para quem não serve | Prometer cura, renda ou milagre |
| Use fotos do produto real | “Antes e depois” montado |

O logotipo de um telejornal, a foto de um famoso sem autorização e o “deu no jornal” inventado são **fraude**, e estão entre os motivos mais comuns de conta encerrada.

## Título e foto: um par

No nativo, o título carrega quase tudo. Três versões da Grão Cedo:

| Título | Leitura |
| --- | --- |
| Conheça a Grão Cedo | Ninguém clica: quem é Grão Cedo? |
| Você NÃO vai acreditar no que tem no seu café | Muito clique, gente irritada |
| O erro na água que deixa o café amargo | Clica quem tem o problema |

A segunda ganha em CTR e perde em venda. É a **isca de clique** (*clickbait*), e as redes de anúncio a limitam.

## Os sites não são iguais

A mesma campanha aparece em centenas de sites. Alguns trazem leitores, e outros, toques acidentais. Todo relatório nativo tem de ser lido **por site**:

```js sites.mjs
const cpaMaximo = 120
const sites = [
  { nome: 'portal-a', verba: 900, vendas: 10 },
  { nome: 'jogos-b', verba: 700, vendas: 0 },
  { nome: 'receitas-c', verba: 400, vendas: 5 },
  { nome: 'blog-d', verba: 60, vendas: 0 },
]
for (const { nome, verba, vendas } of sites) {
  const decisao = vendas > 0
    ? (verba / vendas <= cpaMaximo ? 'manter' : 'reduzir')
    : (verba >= 3 * cpaMaximo ? 'bloquear' : 'esperar')
  console.log(nome.padEnd(11), `R$ ${verba}`.padEnd(8), `${vendas} vendas`.padEnd(10), decisao)
}
```

```bash
node sites.mjs
```

```text
portal-a    R$ 900   10 vendas  manter
jogos-b     R$ 700   0 vendas   bloquear
receitas-c  R$ 400   5 vendas   manter
blog-d      R$ 60    0 vendas   esperar
```

A regra “gastou três vezes o CPA máximo sem vender” é um exemplo. Escolha a sua antes de começar.

## Onde comprar

As redes [Taboola](/conceitos/taboola), [Outbrain](/conceitos/outbrain) e [MGID](/conceitos/mgid) juntam milhares de sites. No Brasil, os grandes portais de notícia também vendem conteúdo patrocinado **direto**, com texto feito pela equipe deles: mais caro, com mais contexto e volume limitado.

## Quando usar

> [!sim] Produto que pede explicação
>
> Finanças pessoais, saúde regulada, educação, casa.

> [!nao] Compra de emergência ou por catálogo
>
> [Busca](/conceitos/search-ads) e Shopping fazem isso melhor.

## O erro mais comum

Mandar o clique direto para a página do produto, como na busca. A pessoa estava **lendo**, e não comprando. Dê a ela mais um pouco de leitura.

> [!atencao] Meça a leitura
>
> Entre o clique e a venda, conte quem leu até o fim e quem clicou para a loja. Se 80% saem no primeiro parágrafo, o título prometeu outra coisa. É ali que se conserta, e não no lance.
