> [!definicao]
>
> **Dívida técnica** é o trabalho que ficou para depois. O SonarQube dá um **tempo de conserto** a cada problema de manutenibilidade e soma tudo: "este projeto deve 3 dias". A palavra foi escolhida de propósito: como no banco, o que dói são os **juros**.

> [!analogia] O barulhinho no motor
>
> Trocar a correia hoje custa uma tarde. Você adia, porque o carro anda. Só que agora ele **gasta mais** em toda viagem, e um dia a correia arrebenta e leva o motor junto. A tarde de serviço é a **dívida**. A gasolina a mais em cada viagem são os **juros**. Adiar uma semana, sabendo disso, é uma decisão. Esquecer é outra coisa.

```animacao
correia-do-motor-sonar
```

## Dívida e juros

| | No banco | No código |
| --- | --- | --- |
| A dívida | O que você pegou | O conserto que ficou para depois |
| Os juros | O que paga todo mês | O tempo a mais em cada mudança |
| Pagar | Quitar | Arrumar |
| Falir | Não conseguir pagar nem os juros | Ninguém mais consegue mudar o sistema |

Um arquivo horrível que **ninguém abre** tem dívida e quase não cobra juros. Um arquivo mediano que muda **toda semana** cobra o tempo todo. Comece pelo segundo.

## De onde vem o número

Cada regra diz quantos minutos o conserto leva. Este arquivo tem três descuidos:

```js src/preco.js
export function preco(tipo, horas, peca, cliente, urgente) {
  var valor = 0
  if (tipo == 'freio') {
    valor = horas * 120 + peca
  } else {
    if (tipo == 'motor') {
      valor = horas * 200 + peca
    }
  }
  return urgente ? (cliente.antigo ? valor * 1.1 : valor * 1.3) : valor
}
```

```text cada problema e o seu tempo
src/preco.js:2  javascript:S3504  5min
    Replace "var" with "let" or "const", which are scoped to the block that declares them.
src/preco.js:6  javascript:S6660  5min
    Replace this nested "if" with a more direct "else if".
src/preco.js:10  javascript:S3358  5min
    Extract this nested ternary operation into an independent statement.
```

E a soma, calculada pelo servidor:

```text a dívida do projeto
sqale_index = 15
sqale_debt_ratio = 4.5
sqale_rating = 1.0
ncloc = 11
```

`sqale_index` é a dívida, em **minutos**. `sqale_debt_ratio` compara com o tamanho do projeto, e vira a nota `sqale_rating`, em que `1.0` é A.

## Um dia tem oito horas

Na tela, a soma vira dias, e cada dia vale **8 horas** de trabalho. "Dívida de 2 dias" são 16 horas, não um fim de semana.

## Dívida boa e dívida ruim

| Tipo | Como soa | O que fazer |
| --- | --- | --- |
| Consciente e anotada | "Vai assim para a feira de sábado, e segunda eu arrumo" | Anote a segunda-feira |
| Consciente e esquecida | "Depois a gente vê" | Dê um prazo ou aceite de vez |
| Sem querer | "Eu não sabia que dava para fazer melhor" | É aqui que a ferramenta ensina |
| Por abandono | "Ninguém mexe nisso, dá medo" | Pare de aumentar; conserte ao passar |

> [!nao] O tempo é um palpite
>
> Cinco minutos para trocar um `var` é razoável. "Uma hora" para dividir uma função enorme pode virar três dias de testes. Use a dívida para **comparar** e ver a **direção**. Não prometa prazo com ela.

> [!atencao] A gasolina a mais
>
> A dívida é o conserto que você adiou, e os juros são pagos a cada mudança. Pague primeiro a do carro que anda todo dia.
