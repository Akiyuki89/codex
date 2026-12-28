> [!definicao]
>
> **Custo** é o que você paga com certeza. **Risco** é o que talvez pague, multiplicado pela chance. Colocar os dois na mesma moeda permite uma pergunta honesta: vale pagar isto, todo ano, para evitar aquilo, de vez em quando?

> [!analogia] O telhado em agosto
>
> Três telhas racharam, e o conserto custa R$ 300 em agosto. Em janeiro, com a chuva, seriam o forro, o sofá e a parede. Isso não quer dizer aceitar **toda** proposta do telheiro: trocar o telhado inteiro por medo de granizo, em uma cidade onde nunca caiu granizo, custa mais do que o estrago.

```animacao
telhado-em-agosto-rei
```

## Para onde vai o dinheiro

```ts contas/custos.ts
import { area, reais } from "./comum.ts";

export function custos(a = area) {
  const total = a.custosDoMes.reduce((t, c) => t + c.reais, 0), folga = a.custosDoMes.reduce((t, c) => t + c.reais * c.folga, 0);
  return { total, folga, porPedido: total / a.pedidosPorMes, porPedidoDepois: (total - folga) / a.pedidosPorMes };
}
if (import.meta.main) {
  const c = custos();
  console.table(area.custosDoMes.map((x) => ({ item: x.item, "por mês": reais(x.reais), "dá para cortar": reais(x.reais * x.folga), prova: x.prova })));
  console.log(`Total ${reais(c.total)} por mês, ${c.porPedido.toFixed(2).replace(".", ",")} por pedido`);
  console.log(`Sem as folgas: ${reais(c.total - c.folga)}, ${c.porPedidoDepois.toFixed(2).replace(".", ",")} por pedido. No ano, ${reais(c.folga * 12)}`);
}
```

| Item | Por mês | Dá para cortar | Prova |
| --- | --- | --- | --- |
| Servidores em nuvem | R$ 74.000 | R$ 17.760 | Máquinas de teste ligadas à noite e no fim de semana |
| Licenças de escritório | R$ 21.600 | R$ 4.104 | 46 contas de quem já saiu, em 240 |
| Sistema de pedidos alugado | R$ 38.000 | R$ 0 | Contrato até setembro, com multa |
| Monitoramento | R$ 17.400 | R$ 6.960 | Duas ferramentas para a mesma coisa |
| Consultoria de suporte | R$ 26.000 | R$ 0 | Única que conhece as etiquetas |

Total: **R$ 177.000 por mês**, em valores inventados. Sozinho, o número não diz se é muito. Dividido por 41 mil pedidos, são **R$ 4,32 por pedido**. Esse dá para acompanhar: se os pedidos dobrarem e a conta também, o custo por pedido fica igual, e ninguém precisa se assustar.

Sem as folgas, ele cai para R$ 3,61. No ano, são R$ 345.888.

Três regras para cortar sem derrubar nada:

1. **Desligue antes de apagar.** Uma semana desligado, com aviso. Se ninguém reclamar, apague.
2. **Comece pelo que tem prova.** “Parece caro” não é prova.
3. **A folga não é a equipe.** Se o corte acaba no trabalho de alguém, ele não foi cortado, foi transferido.

A consultoria é o caso mais interessante. Ela não pode ser cortada **porque uma pessoa só conhece as etiquetas**. O problema de pessoas do artigo anterior aparece aqui como R$ 26.000 por mês.

## O risco, em reais

Para cada risco, duas faixas: a chance por ano e o prejuízo. O programa vive o mesmo ano dez mil vezes e anota o que aconteceu em cada um.

```ts contas/riscos.ts
import { area, emPorcento, reais, type Risco, sorteador } from "./comum.ts";

// Vive o mesmo ano dez mil vezes: em cada um, cada problema acontece ou não.
export function anos(riscos: Risco[], comResposta: boolean, vezes = 10_000, semente = 5): number[] {
  const { sorte, entre } = sorteador(semente);
  return Array.from({ length: vezes }, () => riscos.reduce((perda, r) => {
    const chance = entre(r.porAno) * (comResposta ? r.sobraDoRisco : 1), prejuizo = entre(r.prejuizo), aconteceu = sorte() < chance;
    return perda + (aconteceu ? prejuizo : 0);
  }, 0));
}
export const media = (n: number[]) => n.reduce((a, b) => a + b, 0) / n.length;

if (import.meta.main) {
  console.log(area.aviso);
  console.table(area.riscos.map((r) => {
    const antes = media(anos([r], false)), depois = media(anos([r], true));
    return { risco: r.nome, "perda média por ano": reais(antes), resposta: r.resposta, "evita por ano": reais(antes - depois), "custa por ano": reais(r.custoAno), "vale a pena": antes - depois > r.custoAno ? "sim" : "não" };
  }));
  const escolhidos = area.riscos.map((r) => (media(anos([r], false)) * (1 - r.sobraDoRisco) > r.custoAno ? r : { ...r, sobraDoRisco: 1 }));
  for (const [nome, lista] of [["Hoje", anos(area.riscos, false)], ["Com as respostas escolhidas", anos(escolhidos, true)]] as const)
    console.log(`${nome}: ano sem nenhum problema em ${Math.round((lista.filter((x) => x === 0).length / lista.length) * 100)}% das vezes; perda média ${reais(media(lista))}; um ano ruim em cada vinte passa de ${reais(emPorcento(lista, 0.95))}`);
}
```

| Risco | Perda média por ano | Resposta | Evita por ano | Custa por ano | Compensa? |
| --- | --- | --- | --- | --- | --- |
| Perder os dados e a cópia não abrir | R$ 67.687 | Restaurar uma cópia todo mês | R$ 56.304 | R$ 18.000 | Sim |
| Sair a única pessoa das etiquetas | R$ 37.051 | Formar uma segunda pessoa | R$ 27.829 | R$ 30.000 | Quase |
| Conta antiga usada por um invasor | R$ 48.088 | Desligar a conta no dia da saída | R$ 34.271 | R$ 9.000 | Sim |
| Cair o sistema alugado em data comemorativa | R$ 23.141 | Segundo fornecedor de prontidão | R$ 18.785 | R$ 160.000 | Não |

A média esconde o susto. Em 48% dos anos sorteados, nada acontece. Em um de cada vinte, o prejuízo passa de **R$ 845.669**. Com as duas respostas que compensam, esse ano ruim cai para **R$ 311.992**.

## Quando a conta diz não, e a gente faz

A segunda pessoa nas etiquetas custa R$ 30.000 e evita R$ 27.829. Pela conta, não compensa. Decidimos fazer, e o registro de decisão explica: ninguém deve ser o único apoio de um sistema, e isso abre a chance de rever a consultoria. **A conta informa, e quem lidera decide**, escrevendo que decidiu por outro motivo.

O segundo fornecedor é o contrário. A ideia é boa, dá segurança e custa oito vezes o que evita. Aceitar um risco também é uma decisão, desde que esteja escrito quem aceitou.

> [!nao] Risco verde, amarelo e vermelho
>
> O quadro colorido é bonito e não responde nada: quanto vale um amarelo? Dois amarelos são um vermelho? Uma faixa em reais, mesmo larga, permite comparar com o custo da resposta. Use as cores para chamar a atenção, e a conta para decidir.

> [!atencao] As chances são palpites
>
> Ninguém mediu que há de 3% a 12% de chance de perder os dados. A precisão de R$ 845.669 vem do computador, e não do conhecimento: leia **“algo perto de 800 mil”**. A conta serve para comparar respostas entre si. Se mudar o palpite dentro do razoável inverte a decisão, o próximo passo é descobrir mais.
