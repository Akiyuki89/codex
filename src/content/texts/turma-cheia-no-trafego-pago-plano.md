> [!definicao]
>
> Um **plano de verba** transforma um palpite por etapa em um custo por matrícula, por canal. Ele não acerta o futuro. Serve para descobrir **quais palpites importam** e quais canais precisam de um milagre para dar certo.

> [!analogia] A canjica de trás para a frente
>
> A quermesse quer servir 200 pratos de canjica. A cozinheira não começa pelo milho que tem em casa. Ela pergunta quantos pratos rende uma panela, quanto milho vai em cada uma e quanto custa o quilo. Se um passo muda, **todos os de trás mudam junto**. E ela compra um pouco a mais, porque sempre queima uma panela.

```animacao
canjica-de-tras-para-a-frente-turma
```

## Descer o funil

```ts src/dominio/funil.ts
export type Taxas = { cliqueCentavos: number; contato: number; aula: number; matricula: number };

// Desce o funil: cada etapa custa a anterior dividida pela parte que passa.
export function custos(t: Taxas, atendimentoPorContato = 0) {
  const contato = t.cliqueCentavos / t.contato + atendimentoPorContato;
  const aula = contato / t.aula;
  return { contato, aula, matricula: aula / t.matricula };
}

// Entre que valores a taxa verdadeira pode estar? (intervalo de Wilson, 90%)
export function faixa(acertos: number, total: number, z = 1.645): [number, number] {
  if (total === 0) return [0, 1];
  const p = acertos / total, meio = p + z ** 2 / (2 * total), folga = z * Math.sqrt((p * (1 - p)) / total + z ** 2 / (4 * total ** 2)), base = 1 + z ** 2 / total;
  return [Math.max(0, (meio - folga) / base), Math.min(1, (meio + folga) / base)];
}
```

Um exemplo com a busca, com números inventados: o clique custa R$ 3,20 e 9 em cada 100 visitantes deixam o contato. O contato custa 3,20 ÷ 0,09 = **R$ 35,56**. Some R$ 2,50 do tempo de quem liga e responde: **R$ 38,06**.

De cada 100 contatos, 46 vão à aula experimental, e 41% desses se matriculam. O custo por matrícula é 38,06 ÷ 0,46 ÷ 0,41 = **R$ 201,78**.

O atendimento costuma ficar fora da conta, e ele castiga justamente o canal de contato barato. Mil contatos que não atendem o telefone são **mil ligações**.

## Três cenários

O mesmo programa do artigo anterior mostra cada canal com taxas 30% piores, como supostas e 20% melhores. São suposições inventadas, e não médias de mercado:

| Canal | Cenário | Contato | Matrícula | Cabe em R$ 453,98? |
| --- | --- | --- | --- | --- |
| Busca | ruim | R$ 53,29 | R$ 403,68 | sim |
| Busca | suposto | R$ 38,06 | R$ 201,78 | sim |
| Busca | bom | R$ 32,13 | R$ 141,97 | sim |
| Social | ruim | R$ 21,89 | R$ 789,60 | não |
| Social | suposto | R$ 16,07 | R$ 405,84 | sim |
| Social | bom | R$ 13,81 | R$ 290,60 | sim |
| Portal | ruim | R$ 10,00 | R$ 1.984,13 | não |
| Portal | suposto | R$ 7,75 | R$ 1.076,39 | não |
| Portal | bom | R$ 6,88 | R$ 795,72 | não |

Leia a tabela pelas perguntas que ela responde:

- **A busca aguenta erro.** Mesmo com as taxas 30% piores, cabe no teto.
- **O social depende de acertar.** Cabe por pouco: vale testar, com atenção.
- **O portal precisaria de um milagre.** Nem o cenário bom chega perto.

Então por que não deixar o portal de fora? Neste estudo, ele fica para mostrar o que acontece quando alguém decide pelo contato barato. Em um lançamento seu, **corte no plano** o que nem o cenário bom salva. É o corte mais barato que existe.

## Como as campanhas são organizadas

| Canal | O que anunciar | Cuidado |
| --- | --- | --- |
| Busca | “curso de inglês” com o nome do bairro e “inglês para iniciantes” | [Palavras negativas](/conceitos/palavras-chave-e-negativas): grátis, emprego, tradução |
| Social | Vídeo curto da primeira aula, com a professora | Mostrar a aula como ela é, sem prometer fluência em semanas |
| Portal | Texto sobre como é voltar a estudar adulto | Deixar claro que é um anúncio |

Poucas campanhas, de propósito. Com R$ 3.000 por semana, dividir em vinte conjuntos deixaria cada um com uma dúzia de contatos, e **doze contatos não ensinam nada**.

Cada endereço de anúncio leva as mesmas etiquetas, sempre em minúsculas:

```text
/?utm_source=busca&utm_medium=cpc&utm_campaign=lancamento
/?utm_source=social&utm_medium=cpc&utm_campaign=lancamento
/?utm_source=portal&utm_medium=cpc&utm_campaign=lancamento
```

> [!nao] O cenário bom não é a meta
>
> É comum apresentar só ele à direção, porque é o mais bonito. Quando o mês vem no cenário suposto, parece fracasso. Mostre os três e diga em qual a verba foi calculada. Aqui, foi no do meio, com um plano para o ruim.

> [!atencao] As etapas não são independentes
>
> Multiplicar taxas supõe que elas não conversam. Na prática, um anúncio que promete demais aumenta os contatos e **derruba** as matrículas. Um formulário mais longo faz o contrário. Por isso, mudar uma etapa pede olhar a última, e não só a que você mexeu.
