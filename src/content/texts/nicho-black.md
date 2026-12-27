> [!definicao]
>
> **Nicho black** é uma **gíria** do mercado de anúncios para ofertas que as plataformas **restringem ou proíbem** e para as táticas usadas para veiculá-las mesmo assim. Este módulo explica o assunto para você **entender, se proteger e não entrar nele sem querer**.

> [!analogia] As três bombas de combustível
>
> Na estrada há três vendedores. O primeiro é um posto com licença, extintor e fiscalização: vende algo **perigoso, dentro da regra**. O segundo vende galão no quintal, o que é **proibido**. O terceiro tem placa bonita e põe **água no tanque**. Quem diz “trabalho com combustível” ainda não disse nada. A pergunta é: **qual dos três?**

```animacao
tres-bombas-trafego
```

## Um nome, três coisas

| Grupo | Exemplo | Dá para anunciar? |
| --- | --- | --- |
| **Legal e sensível** | Bebida alcoólica, serviço financeiro, saúde, encontros | Sim, com limites: licença, idade, país, texto |
| **Proibido** | Produto sem registro exigido, atividade vedada por lei | Não |
| **Fraude** | Cura milagrosa, falso famoso, loja que não entrega | Nunca. É caso de polícia |

A confusão interessa a quem está no terceiro grupo. Chamar golpe de “black” faz parecer um **estilo de trabalho**.

A situação de um produto também **muda**. O exemplo mais forte de 2026 são as [apostas no Brasil](/conceitos/apostas-no-brasil).

## Por que existe

- **Procura.** Há muita gente com pressa de emagrecer, ganhar dinheiro ou esconder um problema.
- **Margem.** Uma promessa custa quase nada para produzir.
- **Atraso.** Entre a publicação e o bloqueio existe um intervalo, e há quem viva dele.
- **Curso.** Boa parte do dinheiro vem de **ensinar** o método, e não de aplicá-lo.

## A conta que não aparece

O print mostra a receita de um dia bom. Um exemplo com números redondos do mês inteiro:

```js conta.mjs
const mes = [
  ['receita anunciada no print', 60_000],
  ['verba de anúncio', -30_000],
  ['pedidos de estorno no cartão', -14_000],
  ['saldo retido pelo meio de pagamento', -9_000],
  ['contas e ferramentas perdidas', -8_000],
]
let saldo = 0
for (const [nome, valor] of mes) {
  saldo += valor
  console.log(nome.padEnd(38), String(valor).padStart(7), String(saldo).padStart(7))
}
```

```bash
node conta.mjs
```

```text
receita anunciada no print               60000   60000
verba de anúncio                        -30000   30000
pedidos de estorno no cartão            -14000   16000
saldo retido pelo meio de pagamento      -9000    7000
contas e ferramentas perdidas            -8000   -1000
```

E fora da planilha ficam a conta da empresa bloqueada, o nome do sócio, o reembolso devido e o processo.

## O que pode acontecer

| Onde | Consequência |
| --- | --- |
| Plataforma | Anúncio recusado, conta suspensa, proibição de voltar |
| Meio de pagamento | Saldo retido, contrato encerrado |
| Consumidor | Estorno, Procon, ação na Justiça |
| Justiça | Fraude eletrônica é **estelionato**, com pena de 4 a 8 anos de reclusão e multa (Código Penal, art. 171, § 2º-A) |

Em 2026, a própria Meta anunciou processos contra anunciantes que usavam imagem falsa de famosos e disfarce de página. Entre os réus havia **brasileiros**.

## “Mas o meu produto é legal”

Então o caminho é outro, e existe:

**Do produto sensível ao anúncio**

```fluxo
Confira a lei do Brasil e a do lugar onde vai anunciar.
Leia a política da plataforma para aquela categoria.
Peça as licenças e as verificações exigidas.
Escreva sem promessa que você não consegue provar.
Guarde os comprovantes e comece pequeno.
```

O roteiro completo está em [compliance publicitário](/conceitos/compliance-publicitario).

## Sinais de que estão te puxando para dentro

- “A plataforma não deixa, mas eu tenho um jeito.”
- “Precisa usar a **sua** conta, porque a minha está limitada.”
- “O texto é um para a análise e outro para o cliente.”
- “Não põe isso por escrito.”

> [!nao] Emprestar conta, cartão ou CNPJ
>
> Quem empresta responde junto. Desde abril de 2026, ceder conta bancária para movimentar dinheiro de crime está escrito no próprio artigo do estelionato.

## O erro mais comum

Achar que black é **uma habilidade avançada** de tráfego. Os profissionais mais disputados fazem o contrário: tornam lucrativa uma oferta que pode ficar no ar **por anos**.

> [!atencao] O teste da mesa do almoço
>
> Você explicaria essa oferta à sua família, com o texto do anúncio e a página abertos? Se precisa esconder uma parte, a parte escondida é a resposta. Situação legal conferida em 27/12/2026. Isto não é orientação jurídica.
