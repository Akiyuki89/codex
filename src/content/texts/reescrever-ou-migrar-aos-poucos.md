> [!definicao]
>
> **Reescrever do zero** é fazer o sistema novo inteiro e, um dia, trocar. **Migrar aos poucos** é substituir uma parte por vez, com o antigo e o novo convivendo.

> [!analogia] A receita da avó
>
> A letra está apagada, há manchas, e uma anotação estranha: "**não abrir antes de esfriar**". Você passa a limpo, corta a frase sem sentido, e o pudim desmonta. Metade do que parece bagunça em um sistema antigo é alguém que já desmontou um pudim.

```animacao
receita-da-avo-arq
```

## A corrida contra o alvo que anda

O sistema antigo tem 100 funções e ganha 2 por mês, porque o negócio não para. A equipe nova faz 6 por mês:

```js corrida.mjs
function reescrita(porMes, novasNoAntigo) {
  let alvo = 100, feito = 0, mes = 0;
  while (feito < alvo && mes < 120) { mes++; feito += porMes; alvo += novasNoAntigo; }
  return mes >= 120 ? "não termina em 10 anos" : `termina no mês ${mes}, com ${alvo} funções`;
}
console.log("no papel (o antigo parado):   ", reescrita(6, 0));
console.log("o antigo ganha 2 por mês:     ", reescrita(6, 2));
console.log("metade da equipe apaga fogo:  ", reescrita(3, 2));
console.log("e o antigo ganha 3:           ", reescrita(3, 3));
```

O resultado:

```text saída
no papel (o antigo parado):    termina no mês 17, com 100 funções
o antigo ganha 2 por mês:      termina no mês 25, com 150 funções
metade da equipe apaga fogo:   termina no mês 100, com 300 funções
e o antigo ganha 3:            não termina em 10 anos
```

O plano dizia um ano e meio. Com o mundo real junto, a chegada foge.

## Quando o valor aparece

| Mês | Reescrita total | Aos poucos |
| --- | --- | --- |
| 3 | Nada no ar | O frete novo já funciona |
| 9 | Nada no ar | Frete, cupons e e-mail |
| 18 | "Quase pronto" | Metade fora do antigo |
| Projeto cancelado | Tudo perdido | Fica o que já entrou |

A última linha é a mais importante. Prioridades mudam, e aos poucos **sempre dá para parar** com ganho.

## Entre os extremos

Nem tudo precisa virar código novo. Para cada parte do sistema, há várias saídas:

```ramos
O que fazer com esta parte?
Ninguém usa -> Aposente: é a migração mais barata que existe
Todo mundo tem igual, como folha de pagamento -> Compre pronto
Funciona e quase não muda -> Deixe quieta, ou só mude de máquina
Funciona, e a base envelheceu -> Atualize a base, sem mexer nas regras
Muda toda semana e quebra sempre -> Esta merece ser refeita
```

Comece a lista pela primeira linha. Medindo o uso, quase todo sistema antigo tem telas que ninguém abre há um ano.

## Quando reescrever é o certo

- O sistema é **pequeno**: umas poucas semanas de trabalho.
- Dá para listar **todas** as regras, com alguém que as conhece.
- Pode parar por um fim de semana.
- A base antiga impede até um passo intermediário.

Se três das quatro valem, reescreva sem culpa.

> [!sim] Reescreva por dentro da migração
>
> "Aos poucos" quer dizer reescrever, só que **um pedaço por vez**. O frete pode nascer do zero, em duas semanas, enquanto o resto espera.

> [!nao] "Desta vez vamos fazer direito"
>
> A equipe que fez o antigo também queria fazer direito. O que muda o resultado é o tamanho do passo, e não a vontade.

> [!atencao] Congelar o antigo raramente funciona
>
> Prometer ao negócio "nenhuma novidade por um ano" dura até a primeira concorrente lançar algo. Planeje contando com mudanças no meio.
