> [!definicao]
>
> Uma **regra de decisão** diz, antes de a campanha começar, que número leva a que atitude. Com pouca gente, o número do meio engana. Por isso a regra pergunta: **entre que valores o custo verdadeiro pode estar?**

> [!analogia] Os três anzóis
>
> O pescador joga três iscas diferentes e espera. Em dez minutos, a minhoca pegou um peixe, e as outras, nenhum. Trocar tudo por minhoca seria confundir sorte com isca. Ele combinou consigo mesmo: **uma hora de linha na água** antes de mudar, e sempre deixa um anzol com a isca que está perdendo, porque o rio muda.

```animacao
tres-anzois-turma
```

## A regra

```ts src/dominio/decisao.ts
import { faixa } from "./funil.ts";

// gasto = anúncios + tempo de quem atende os contatos
export type Leitura = { canal: string; gasto: number; contatos: number; sucessos: number }; // só contatos que já tiveram tempo de decidir
export type Conselho = { canal: string; acao: "aumentar" | "manter" | "diminuir" | "esperar"; motivo: string };

const reais = (centavos: number) => `R$ ${Math.round(centavos / 100)}`;

// A regra é escrita antes do lançamento, para ninguém discutir com o número na mão.
export function aconselhar(l: Leitura, teto: number): Conselho {
  if (l.contatos < 40) return { canal: l.canal, acao: "esperar", motivo: `${l.contatos} contatos maduros é pouco` };
  const porContato = l.gasto / l.contatos, [pior, melhor] = faixa(l.sucessos, l.contatos);
  const [caro, barato] = [pior ? porContato / pior : Infinity, porContato / melhor];
  const entre = `entre ${reais(barato)} e ${Number.isFinite(caro) ? reais(caro) : "sem limite"} cada, teto de ${reais(teto)}`;
  if (caro <= teto) return { canal: l.canal, acao: "aumentar", motivo: entre };
  if (barato > teto) return { canal: l.canal, acao: "diminuir", motivo: entre };
  return { canal: l.canal, acao: "manter", motivo: entre };
}

const PASSO = { aumentar: 1.25, manter: 1, esperar: 1, diminuir: 0.5 };
const MINIMO = 0.05; // um canal fraco ainda recebe um pouco, para poder provar que mudou

// Muda aos poucos e nunca gasta além da verba da semana.
export function dividir(verba: number, atual: Record<string, number>, conselhos: Conselho[]): Record<string, number> {
  const pesos = Object.fromEntries(conselhos.map((c) => [c.canal, Math.max(atual[c.canal]! * PASSO[c.acao], MINIMO * verba)]));
  const soma = Object.values(pesos).reduce((a, b) => a + b, 0);
  return Object.fromEntries(Object.entries(pesos).map(([canal, peso]) => [canal, Math.round((verba * peso) / soma)]));
}
```

A função `faixa`, do artigo do plano, calcula o **intervalo de Wilson**: dado o que se viu, entre que valores a taxa verdadeira pode estar, acertando em cerca de 90% das vezes. Testamos isso: em 4.000 campanhas sorteadas, a faixa continha a taxa certa em cerca de nove de cada dez.

| O que a faixa mostra | Decisão |
| --- | --- |
| Menos de 40 contatos maduros | Esperar |
| Inteira abaixo do teto | Aumentar 25% |
| Inteira acima do teto | Cortar pela metade |
| O teto está no meio | Manter |

## Contato maduro

Um contato de ontem ainda não teve tempo de ir à aula. Se ele entra na conta, a semana mais recente **sempre parece a pior**. Nossa leitura só olha contatos com pelo menos uma semana, quando a pergunta é sobre a aula, e com duas, quando é sobre o pagamento.

## Uma semana de verdade (inventada)

Este é o fim da terceira semana de um lançamento simulado, decidindo pelo **pagamento**:

```text
fim da semana 3: manter social, entre R$ 168 e R$ 1005 cada, teto de R$ 454
fim da semana 3: manter portal, entre R$ 255 e R$ 2293 cada, teto de R$ 454
```

Metade do lançamento passou, e a faixa do portal vai de excelente a desastroso. A regra está certa em não decidir, e isso é um problema: **a certeza chega depois que o dinheiro acabou.**

## Um sinal que chega antes

A aula experimental acontece em poucos dias, e há de duas a nove vezes mais aulas do que matrículas. Com mais acontecimentos, a faixa encolhe mais cedo. O teto precisa ser traduzido: se supomos que 41% das aulas da busca viram matrícula, uma aula da busca vale 41% do teto, **R$ 186**. No portal, com 12%, vale R$ 54.

A mesma semana, no mesmo mercado inventado, decidindo pela aula:

```text
fim da semana 3: aumentar busca, entre R$ 93 e R$ 176 cada, teto de R$ 186
fim da semana 3: manter social, entre R$ 70 e R$ 125 cada, teto de R$ 100
fim da semana 3: diminuir portal, entre R$ 97 e R$ 191 cada, teto de R$ 54
```

Na semana seguinte, a verba da busca passou de R$ 1.200 para R$ 1.500, e a do portal caiu de R$ 600 para R$ 300. O sinal antecipado tem um preço: ele depende do palpite de quantas aulas viram matrícula. Na quarta semana, já dá para **conferir esse palpite** com os primeiros pagamentos.

## Mudar aos poucos

`dividir` nunca passa da verba e limita o passo. Há dois motivos. O primeiro é a sorte: um erro de 25% se corrige na semana seguinte. O segundo é que gastar mais no mesmo canal **encarece o clique**, porque as pessoas mais interessadas já foram alcançadas. Dobrar a verba não dobra os alunos.

> [!nao] Olhar todo dia até o número agradar
>
> Quem confere a faixa todo dia e para quando ela fica boa vai achar um campeão mesmo onde não existe nenhum. Marque o dia da decisão: aqui, toda segunda-feira. Nos outros dias, olhe só se algo **quebrou**: página fora do ar, verba parada, etiqueta desconhecida.

> [!atencao] A regra não pensa por você
>
> Ela não sabe que a segunda turma já encheu, que choveu a semana inteira ou que o anúncio atrai gente que não é o público do curso. Deixe alguém **discordar dela por escrito**, com o motivo. Se isso acontecer toda semana, a regra é que está errada.
