> [!definicao]
>
> **Diagnosticar** uma campanha é descobrir **em qual etapa** o resultado se perde. O método é andar **de trás para frente**: do lucro até a impressão.

> [!analogia] O encanador e a torneira seca
>
> A torneira da cozinha não pinga. O encanador ruim troca a caixa-d’água. O bom começa **na torneira**: tem água no sifão? No registro? No cano da parede? Ele volta passo a passo e para no primeiro ponto seco. O conserto é ali, e o resto fica como está.

```animacao
torneira-seca-trafego
```

## As sete perguntas

Responda nesta ordem e **pare na primeira resposta ruim**:

**Do dinheiro ao anúncio**

```fluxo
1. Sobrou margem depois da mídia?
2. O CAC cabe no limite do negócio?
3. A compra final acontece na taxa de sempre?
4. Em qual passagem do funil está a maior queda?
5. Quem chega é o público que o anúncio prometia trazer?
6. A atenção custa um valor razoável?
7. A medição está contando direito?
```

Quem começa pela sexta pergunta passa a tarde trocando a cor do botão, enquanto o pagamento recusa metade dos cartões.

## Do sintoma ao lugar

| Você vê | Procure em |
| --- | --- |
| Quase nenhuma impressão | Verba, lance, público pequeno, anúncio em revisão |
| Muita impressão, pouco clique | Mensagem, imagem, público |
| Muito clique, pouca visita na página | Página lenta, clique acidental, medição |
| Muita visita, pouco contato | Página diferente da promessa, formulário |
| Muito contato, pouca venda | Interesse falso, demora no atendimento, preço |
| Muita venda, pouco lucro | [Margem](/conceitos/margem-roas-e-roi), desconto, custo ignorado |
| Tudo caiu no mesmo dia | Medição, pagamento ou site fora do ar |

## Um caso

A Grão Cedo costuma ter 100 vendas por mês. Neste, foram 40, com a mesma verba. O dono quer um anúncio novo. O diagnóstico compara os dois meses:

```js comparar.mjs
const antes = { cliques: 10_000, visitas: 9_000, carrinhos: 900, pagos: 100 }
const agora = { cliques: 10_200, visitas: 9_100, carrinhos: 910, pagos: 40 }
const etapas = Object.keys(antes)

for (let i = etapas.length - 1; i > 0; i--) {
  const [de, para] = [etapas[i - 1], etapas[i]]
  const taxa = (mes) => (mes[para] / mes[de]) * 100
  const variacao = (taxa(agora) / taxa(antes) - 1) * 100
  console.log(
    `${de} → ${para}`.padEnd(20),
    `${taxa(antes).toFixed(1)}% → ${taxa(agora).toFixed(1)}%`.padEnd(16),
    `${variacao.toFixed(0)}%`,
  )
}
```

```bash
node comparar.mjs
```

```text
carrinhos → pagos    11.1% → 4.4%     -60%
visitas → carrinhos  10.0% → 10.0%    0%
cliques → visitas    90.0% → 89.2%    -1%
```

As três primeiras etapas estão iguais. A queda está **entre o carrinho e o pagamento**. Anúncio nenhum conserta isso. Basta testar uma compra de verdade para ver o Pix falhando.

## Desconfie do medidor

Mudança grande e repentina raramente é gosto do público. Antes de mexer na campanha, confira:

- O número de pedidos no **banco de dados** também caiu?
- Alguém publicou uma versão nova do site naquele dia?
- O [evento de compra](/conceitos/eventos-de-conversao) ainda dispara?

Se o banco mostra 100 pedidos e o painel mostra 40, quem quebrou foi a medição.

## Quando usar

> [!sim] Toda vez que o resultado mudar
>
> E também quando melhorar. Um salto sem explicação pode ser venda contada em dobro.

> [!nao] Com poucos dias de campanha
>
> Dez cliques não têm padrão. Espere o volume combinado em [continuar, ajustar ou cortar](/conceitos/continuar-ajustar-ou-cortar).

## O erro mais comum

Consertar o que é visível em vez do que está quebrado. O anúncio aparece na tela de todo mundo, então todo mundo opina sobre ele. O erro no pagamento só aparece no registro do servidor.

> [!atencao] Separe antes de concluir
>
> Uma média pode estar normal e esconder um desastre. Quebre por celular e computador, por navegador, por campanha. “A conversão caiu” costuma virar “a conversão caiu **no iPhone, desde terça**”.
