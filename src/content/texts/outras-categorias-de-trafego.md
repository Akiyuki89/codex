> [!definicao]
>
> Estes canais funcionam **dentro de um lugar específico**: uma loja on-line, uma loja de aplicativos, um mapa, um podcast. Cada um tem o seu jeito de medir.

> [!analogia] A gaveta dos utensílios esquisitos
>
> Garfo, faca e colher resolvem quase tudo. Mas toda cozinha tem uma gaveta com o abridor de lata, o ralador e o saca-rolhas. Você usa **pouco**, e na hora certa nada os substitui. Ninguém abre vinho com colher.

```animacao
gaveta-de-utensilios-trafego
```

## Retail media: a prateleira paga

É o anúncio **dentro de um marketplace ou de uma loja**: Mercado Livre, Amazon, Magalu, supermercados. A pessoa já está com o cartão na mão, e a venda acontece ali mesmo, então a medição é direta.

A métrica da casa é o **ACOS** (*advertising cost of sales*): verba ÷ vendas do anúncio.

> ACOS = 200 ÷ 1.000 = 20%

É o ROAS de cabeça para baixo: ACOS de 20% é ROAS 5. Para empatar, ele precisa ficar **abaixo da margem que sobra depois da comissão do marketplace**. Com margem de 45% e comissão de 15%, o limite cai para 30%.

> [!sim] Produto com estoque, avaliação e foto boas
>
> O anúncio leva à página, e ela precisa vender.

> [!nao] Construir base de clientes
>
> O cadastro costuma ser do marketplace. Você ganha a venda, e não o contato.

## Aplicativos: instalar é só o começo

O **Google** tem a campanha de aplicativo, e a **Apple** tem os anúncios de busca dentro da App Store. A conta mais vista é o **CPI**, custo por instalação. Sozinha, ela engana:

```js apps.mjs
const campanhas = {
  A: { verba: 1_000, instalaram: 1_000, voltaramDia7: 40, pagaram: 5 },
  B: { verba: 1_000, instalaram: 250, voltaramDia7: 90, pagaram: 25 },
}
for (const [nome, c] of Object.entries(campanhas)) {
  console.log(nome,
    `CPI ${(c.verba / c.instalaram).toFixed(2)}`,
    `voltam no dia 7: ${Math.round((c.voltaramDia7 / c.instalaram) * 100)}%`,
    `custo por pagante ${c.verba / c.pagaram}`)
}
```

```bash
node apps.mjs
```

```text
A CPI 1.00 voltam no dia 7: 4% custo por pagante 200
B CPI 4.00 voltam no dia 7: 36% custo por pagante 40
```

A campanha A instala por um quarto do preço e traz clientes **cinco vezes mais caros**. Olhe a volta no dia 1, 7 e 30.

## Local: trazer gente à porta

Para padaria, clínica e oficina, a busca “perto de mim” e o mapa valem mais do que qualquer rede. O caminho é ter o **perfil da empresa** no Google completo, anunciar num raio curto e contar **ligações, rotas pedidas e mensagens**. Pergunte no balcão como a pessoa chegou.

> [!nao] Raio de 50 km para uma padaria
>
> Ninguém atravessa a cidade por pão. Comece com o bairro.

## Áudio e podcast

O anúncio toca entre músicas ou é lido por quem apresenta. Alcança a pessoa **com as mãos ocupadas**: dirigindo, lavando louça. Ninguém clica, então a medição usa um **cupom falado** ou um endereço curto e fácil de lembrar.

## Afiliados: pagar pelo resultado

Outras pessoas divulgam e ganham **comissão por venda**. O risco do anúncio fica com elas, e o risco da **reputação** fica com você. Combine por escrito:

- o que pode ser prometido e o que não pode;
- se podem comprar anúncio com o **nome da sua marca**;
- quando a comissão é paga: depois do prazo de devolução;
- o aviso de que a indicação é paga, obrigatório para quem recomenda.

> [!nao] Afiliado sem regra
>
> Ele anuncia na busca pelo nome da sua loja, leva quem já ia comprar e cobra comissão por isso.

## O erro mais comum

Medir todos pelo mesmo CPA do site. A venda no marketplace tem comissão, o app rende em meses e o cartaz do bairro não tem clique. Cada canal pede a **conta de margem dele**.

> [!atencao] Regra de bolso
>
> Se o cliente já está **dentro** de um lugar, como o marketplace, o mapa ou a loja de apps, anuncie ali. Tirá-lo de lá para levá-lo ao seu site custa caro e só compensa quando ele vai voltar muitas vezes.
