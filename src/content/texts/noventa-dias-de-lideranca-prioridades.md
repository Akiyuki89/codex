> [!definicao]
>
> O **custo do atraso** é quanto a empresa perde por semana enquanto algo não fica pronto. Priorizar é escolher **quem espera**, porque alguém sempre espera. A conta não escolhe por você: ela mostra o preço de cada escolha.

> [!analogia] A fila da oficina
>
> Chegam três carros. O colecionador quer pintar um Opala, seis dias de trabalho. O taxista tem um farol queimado, vinte minutos, e perde o dia inteiro parado. O primo do dono só quer uma lavagem. Quem começa pelo Opala porque **chegou primeiro e é bonito** deixa o taxista uma semana sem trabalhar.

```animacao
fila-da-oficina-rei
```

## Quanto cabe, de verdade

Antes de ordenar, é preciso saber o tamanho do prato. No papel, 28 pessoas em 13 semanas são 364 semanas de trabalho. Dali saem férias (8%), plantão e urgências (27%) e reuniões (15%), um desconto sobre o outro:

> 364 × 0,92 × 0,73 × 0,85 = **208**

Quem promete com base em 364 já começa o trimestre atrasado. E repare no tamanho das urgências: mais de um quarto do tempo. Reduzi-las pode render mais do que contratar.

## A conta da espera

```ts contas/fila.ts
import { area, emPorcento, type Iniciativa, meio, reais, sorteador } from "./comum.ts";

export type Tarefa = { nome: string; semanas: number; perda: number };
export const noMeio = (i: Iniciativa): Tarefa => ({ nome: i.nome, semanas: meio(i.semanas), perda: meio(i.perdaPorSemana) });

// Enquanto uma iniciativa não termina, ela continua custando. Quem está no fim da fila espera todas as da frente.
export function custoDaEspera(fila: Tarefa[]): number {
  let semana = 0, custo = 0;
  for (const t of fila) { semana += t.semanas; custo += t.perda * semana; }
  return custo;
}
export const porPerdaEvitada = (t: Tarefa[]) => t.toSorted((a, b) => b.perda / b.semanas - a.perda / a.semanas);

export function* ordens<T>(itens: T[]): Generator<T[]> {
  if (itens.length <= 1) { yield itens; return; }
  for (const [i, item] of itens.entries()) for (const resto of ordens(itens.toSpliced(i, 1))) yield [item, ...resto];
}
export const semanasDePessoa = (c = area.capacidade) => c.pessoas * c.semanas * (1 - c.ferias) * (1 - c.plantaoEUrgencias) * (1 - c.reunioes);

if (import.meta.main) {
  const pedido = area.iniciativas.map(noMeio), calculada = porPerdaEvitada(pedido);
  const curtas = pedido.toSorted((a, b) => a.semanas - b.semanas), altas = pedido.toSorted((a, b) => b.perda - a.perda);
  console.log(area.aviso);
  console.log(`Capacidade: ${area.capacidade.pessoas * area.capacidade.semanas} semanas de pessoa no papel, ${Math.round(semanasDePessoa())} de verdade`);
  for (const [nome, fila] of Object.entries({ "na ordem em que pediram": pedido, "a maior perda primeiro": altas, "a mais curta primeiro": curtas, "perda dividida por semanas": calculada }))
    console.log(`${nome.padEnd(27)} ${reais(custoDaEspera(fila))}`);
  let melhor = Infinity, quantas = 0;
  for (const o of ordens(pedido)) { quantas++; melhor = Math.min(melhor, custoDaEspera(o)); }
  console.log(`a melhor de ${quantas} ordens`.padEnd(27), reais(melhor));

  // As estimativas são faixas. Quem continua na frente quando elas mudam?
  const { entre } = sorteador(9), vezes = 10_000, noTopo = new Map<string, number>(), economia: number[] = [];
  for (let i = 0; i < vezes; i++) {
    const sorteadas = area.iniciativas.map((x) => ({ nome: x.nome, semanas: entre(x.semanas), perda: entre(x.perdaPorSemana) }));
    for (const t of porPerdaEvitada(sorteadas).slice(0, 3)) noTopo.set(t.nome, (noTopo.get(t.nome) ?? 0) + 1);
    const porNome = new Map(sorteadas.map((t) => [t.nome, t]));
    economia.push(1 - custoDaEspera(calculada.map((t) => porNome.get(t.nome)!)) / custoDaEspera(sorteadas));
  }
  console.table(calculada.map((t) => ({ iniciativa: t.nome, semanas: t.semanas, "perda por semana": reais(t.perda), "perda ÷ semanas": Math.round(t.perda / t.semanas), "entre as 3 primeiras": `${Math.round(((noTopo.get(t.nome) ?? 0) / vezes) * 100)}%` })));
  console.log(`Economia da fila calculada, em 10.000 sorteios: de ${Math.round(emPorcento(economia, 0.05) * 100)}% a ${Math.round(emPorcento(economia, 0.95) * 100)}%`);
}
```

Um exemplo com dois projetos. O primeiro leva 2 semanas e custa R$ 100 por semana parado. O segundo leva 3 e custa R$ 10. Fazendo nessa ordem, o primeiro custa 2 × 100, e o segundo, que só termina na semana 5, custa 5 × 10. Total: **R$ 250**. Na ordem contrária, 3 × 10 + 5 × 100 = R$ 530.

```text
EMPRESA INVENTADA. Pessoas, valores e resultados foram criados para o estudo.
Capacidade: 364 semanas de pessoa no papel, 208 de verdade
na ordem em que pediram     R$ 1.612.375
a maior perda primeiro      R$ 1.080.125
a mais curta primeiro       R$ 967.125
perda dividida por semanas  R$ 820.875
a melhor de 40320 ordens    R$ 820.875
```

O trabalho é o mesmo, com as mesmas pessoas. **Só a ordem mudou**, e a espera custa metade.

Repare no segundo lugar: “a mais curta primeiro” ganhou de “a maior perda primeiro”. Um projeto valioso e enorme, na frente da fila, faz todos os outros esperarem.

| Iniciativa | Semanas | Perda por semana | Perda ÷ semanas | Entre as 3 primeiras |
| --- | --- | --- | --- | --- |
| Pedido que se perde na integração | 3 | R$ 12.500 | 4.167 | 100% |
| Cópia de segurança testada | 1,5 | R$ 5.750 | 3.833 | 99% |
| Rotas que ignoram feriado | 2,5 | R$ 5.500 | 2.200 | 96% |
| Etiquetas sem depender de uma pessoa | 5 | R$ 6.000 | 1.200 | 5% |
| Aplicativo para lojistas | 18 | R$ 9.500 | 528 | 0% |
| Tela nova para o comercial | 8 | R$ 4.000 | 500 | 0% |
| Painel do presidente | 4 | R$ 1.000 | 250 | 0% |
| Troca do banco de dados | 14 | R$ 3.000 | 214 | 0% |

## E se as estimativas estiverem erradas?

Elas estão. Por isso o programa sorteia dez mil vezes valores **dentro das faixas** e refaz a fila. A última coluna conta quantas vezes cada iniciativa ficou entre as três primeiras.

O resultado traz alívio: as três primeiras são quase sempre as mesmas. Não é preciso discutir se a perda da integração é de 9 ou de 16 mil. **A resposta não muda.** Discuta a quarta em diante, onde a dúvida importa. Nos sorteios, a fila calculada economizou de 40% a 58%, em comparação com a ordem dos pedidos.

Duas das quatro primeiras não foram pedidas por ninguém. Cópia de segurança e dependência de uma pessoa **não têm quem grite por elas**. Essa é uma das razões de existir uma liderança técnica.

## Dizer “não agora”

O painel do presidente caiu para o sétimo lugar. A conversa é direta, com a conta na mesa:

> “O painel leva quatro semanas. Se ele for primeiro, os outros esperam mais, e o total sobe cerca de R$ 135 mil. Posso fazer assim, se o senhor souber de algo que a conta não sabe. O que ele resolveria?”

A pergunta do fim é sincera. Às vezes existe um motivo que ninguém contou, como uma visita de investidores, e a perda por semana estava errada. Aí a **conta muda**, à vista de todos, em vez de a fila ser furada em silêncio.

> [!nao] Ajustar a perda até o projeto subir
>
> Quem quer muito um projeto escreve que ele perde R$ 50 mil por semana. Peça a mesma coisa para todos: de onde vem o número, e quem perde esse dinheiro. Peça uma faixa, e não um ponto. E registre quem estimou, para todo mundo aprender com o erro depois.

> [!atencao] A conta supõe uma equipe, uma coisa por vez
>
> Com quatro equipes trabalhando ao mesmo tempo, a ordem exata pode mudar, embora o princípio continue. Ela também ignora dependências, prazos de lei e a vontade de aprender. Um projeto obrigatório por lei **não entra na fila**: ele tem data. Use a conta para começar a conversa, e não para encerrá-la.
