> [!definicao]
>
> **B2B** (*business to business*) é vender **de empresa para empresa**. O anúncio não fecha a compra: ele **começa uma conversa** com um grupo de pessoas que decide junto.

> [!analogia] O piano da escola
>
> O professor de música quer o piano. A diretora quer saber se cabe na sala. O tesoureiro quer saber o preço. O zelador pergunta por onde ele entra. Se você convencer **só o professor**, a escola continua sem piano. E ninguém compra piano na primeira visita à loja.

```animacao
piano-da-escola-trafego
```

## Quem está na decisão

| Pessoa | Quer saber | Mostre |
| --- | --- | --- |
| Quem usa | “Vai facilitar meu dia?” | Demonstração, teste |
| Quem avalia | “É seguro? Integra?” | Documentação técnica |
| Quem aprova | “Dá retorno?” | Conta com números, casos reais |
| Quem compra | “Qual o contrato?” | Preço, prazos, garantias |

## As etapas

| Sigla | Nome | Quer dizer |
| --- | --- | --- |
| **Lead** | Contato | Deixou os dados |
| **MQL** | Qualificado pelo marketing | Tem o perfil: cargo, tamanho da empresa |
| **SQL** | Qualificado por vendas | O vendedor conversou e **aceitou** |
| **Oportunidade** | Proposta em andamento | Há problema, verba e prazo |
| **Cliente** | Contrato | Assinou |

O que é um MQL varia de empresa para empresa. Escreva a definição **com** o time de vendas. Sem isso, um lado comemora e o outro reclama.

## Dois canais, números de exemplo

```js oportunidade.mjs
const canais = {
  linkedin: { verba: 10_000, leads: 50, oportunidades: 10, clientes: 3 },
  busca: { verba: 10_000, leads: 100, oportunidades: 12, clientes: 4 },
  ebook: { verba: 10_000, leads: 500, oportunidades: 4, clientes: 1 },
}
for (const [nome, c] of Object.entries(canais)) {
  const por = (n) => String(Math.round(c.verba / n)).padStart(6)
  console.log(nome.padEnd(9), 'lead', por(c.leads), ' oportunidade', por(c.oportunidades), ' cliente', por(c.clientes))
}
```

```bash
node oportunidade.mjs
```

```text
linkedin  lead    200  oportunidade   1000  cliente   3333
busca     lead    100  oportunidade    833  cliente   2500
ebook     lead     20  oportunidade   2500  cliente  10000
```

O e-book tem o contato **dez vezes mais barato** e o cliente mais caro. Quem só olha a primeira coluna triplica a verba dele.

## Onde anunciar

| Lugar | Bom para |
| --- | --- |
| [Busca](/conceitos/search-ads) | Quem já procura “sistema de ponto para clínica” |
| [LinkedIn](/conceitos/linkedin-ads) | Alcançar um **cargo** específico |
| **Sites de comparação de software** | Quem está montando a lista final |
| *Remarketing* | Continuar presente durante os meses de decisão |

Nos sites de comparação, o comprador lê avaliações lado a lado. Em 2026, a G2 comprou da Gartner o Capterra, o Software Advice e o GetApp, então quatro dos mais conhecidos passaram a ter **o mesmo dono**. O clique ali é caro, e a pessoa está perto de decidir. Antes de pagar, tenha avaliações reais.

## Fechar o circuito

A venda acontece no sistema do time comercial, meses depois. Para o anúncio aprender:

**Do contrato de volta ao anúncio**

```fluxo
O formulário grava a origem e o click ID no cadastro.
O vendedor muda a etapa no sistema.
Cada mudança de etapa vira um evento com valor.
A plataforma recebe e procura gente parecida com quem fechou.
```

O envio está em [conversões no Google Ads](/conceitos/conversoes-no-google-ads).

## Quando usar

> [!sim] Contrato que vale o esforço
>
> Com margem de R$ 20.000 por cliente, uma oportunidade de R$ 1.000 é ótima.

> [!nao] Produto de R$ 30 por mês, sem vendedor
>
> Trate como venda para pessoa: teste grátis, cartão e pronto.

## O erro mais comum

Formulário com 14 campos “para qualificar”. Quem é bom desiste, e sobra estudante. Peça nome, e-mail de trabalho e **uma** pergunta que separa: “quantos funcionários?”. O resto o vendedor descobre.

> [!atencao] Velocidade vale verba
>
> O contato chega às 10h e a ligação sai na quinta-feira. Até lá, o concorrente já apresentou. Meça o tempo até a **primeira resposta**. Melhorá-lo costuma custar menos do que comprar mais contatos.
