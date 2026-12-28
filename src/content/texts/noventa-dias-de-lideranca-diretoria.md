> [!definicao]
>
> O **relato à diretoria** responde a três perguntas de quem decide sem ser da área: o que mudou, o que pode dar errado e o que precisam de mim. Tudo o que não ajuda a responder é **assunto para outra conversa**.

> [!analogia] A parteira e a família na sala
>
> O parto demora. De hora em hora, a parteira abre a porta e diz três coisas: como está a mãe, o que ela está fazendo e **quando volta com notícias**. Se há uma complicação, ela diz que há. A família aguenta notícia ruim. O que ninguém aguenta é a porta fechada.

```animacao
parteira-na-porta-rei
```

## O modelo e o programa

```text modelos/relato-da-diretoria.md
TECNOLOGIA EM 90 DIAS                                 {{aviso}}

EM UMA FRASE
  Os consertos chegam em {{horasDepois}} horas, e não mais em {{horasAntes}}. O próximo passo é {{pedido}}.

O QUE MUDOU                         dia 1          dia 90
  Mudanças no ar, por semana        {{semanaAntes}}            {{semanaDepois}}
  Do pronto ao ar, no meio          {{horasAntes}} h          {{horasDepois}} h
  Mudanças que dão problema         {{falhaAntes}}            {{falhaDepois}}
  Tempo para consertar, no meio     {{voltaAntes}} min        {{voltaDepois}} min
  Custo por pedido                  R$ {{custoAntes}}        R$ {{custoDepois}}

O QUE NÃO MELHOROU
  {{piorou}}
  A queda nos problemas ainda pode ser sorte ({{chanceFalha}} de chance). Medimos de novo em 90 dias.

O QUE PODE DAR ERRADO
  Um ano ruim em cada vinte custaria mais de {{anoRuimAntes}}. Com as respostas aprovadas, {{anoRuimDepois}}.

O QUE PRECISO DE VOCÊS
  Peço para {{pedido}}. Se a resposta for não, a tela do comercial fica para o trimestre seguinte.
```

```ts contas/relato.ts
// Preenche o relato com números calculados. Ninguém digita um número à mão.
import { readFileSync, writeFileSync } from "node:fs";
import { area, emPorcento, reais } from "./comum.ts";
import { custos } from "./custos.ts";
import { ler, podeSerSorte, resumir } from "./entregas.ts";
import { anos } from "./riscos.ts";

const br = (n: number, casas = 0) => n.toFixed(casas).replace(".", ",");
const pct = (n: number) => `${Math.round(n * 100)}%`;

export function relato(modelo: string, csv: string): string {
  const todas = ler(csv), de = (p: string, time?: string) => todas.filter((m) => m.periodo === p && (!time || m.time === time));
  const [a, d, c] = [resumir(de("antes")), resumir(de("depois")), custos()];
  const piores = [...new Set(todas.map((m) => m.time))].flatMap((time) => {
    const [x, y] = [resumir(de("antes", time)), resumir(de("depois", time))];
    return y.parteQueFalha > x.parteQueFalha ? [`Equipe de ${time}: as mudanças com problema foram de ${pct(x.parteQueFalha)} para ${pct(y.parteQueFalha)}.`] : [];
  });
  const paga = area.riscos.filter((r) => r.custoAno < 20_000).map((r) => r.nome); // as duas respostas aprovadas
  const respondidos = area.riscos.map((r) => (paga.includes(r.nome) ? r : { ...r, sobraDoRisco: 1 }));
  const valores: Record<string, string> = {
    aviso: "EMPRESA INVENTADA", pedido: "aprovar cinco semanas para a segunda pessoa nas etiquetas",
    semanaAntes: br(a.porSemana, 1), semanaDepois: br(d.porSemana, 1), horasAntes: br(a.horasNoMeio), horasDepois: br(d.horasNoMeio),
    falhaAntes: pct(a.parteQueFalha), falhaDepois: pct(d.parteQueFalha), voltaAntes: br(a.minutosParaVoltar), voltaDepois: br(d.minutosParaVoltar),
    custoAntes: br(c.porPedido, 2), custoDepois: br(c.porPedidoDepois, 2), piorou: piores.join("\n  ") || "Nada piorou nas medidas que acompanhamos.",
    chanceFalha: pct(podeSerSorte(de("antes"), de("depois"), (m) => resumir(m).parteQueFalha)),
    anoRuimAntes: reais(emPorcento(anos(area.riscos, false), 0.95)), anoRuimDepois: reais(emPorcento(anos(respondidos, true), 0.95)),
  };
  return modelo.replace(/\{\{(\w+)\}\}/g, (_, nome: string) => {
    const valor = valores[nome];
    if (valor === undefined) throw new Error(`O modelo pede "${nome}", e ninguém calcula isso`);
    return valor;
  });
}
if (import.meta.main) {
  const texto = relato(readFileSync("modelos/relato-da-diretoria.md", "utf8"), readFileSync("dados/entregas.csv", "utf8"));
  writeFileSync("relato.md", texto);
  console.log(texto);
}
```

Os campos entre chaves são preenchidos pelo programa. Se alguém acrescentar um campo que ninguém calcula, ele **para com erro**. Isso evita a pior frase de uma reunião: “esse número eu preciso confirmar”.

```bash
npm run relato
```

```text
TECNOLOGIA EM 90 DIAS                                 EMPRESA INVENTADA

EM UMA FRASE
  Os consertos chegam em 60 horas, e não mais em 129. O próximo passo é aprovar cinco semanas para a segunda pessoa nas etiquetas.

O QUE MUDOU                         dia 1          dia 90
  Mudanças no ar, por semana        7,0            11,5
  Do pronto ao ar, no meio          129 h          60 h
  Mudanças que dão problema         19%            14%
  Tempo para consertar, no meio     203 min        79 min
  Custo por pedido                  R$ 4,32        R$ 3,61

O QUE NÃO MELHOROU
  Equipe de pedidos: as mudanças com problema foram de 11% para 19%.
  A queda nos problemas ainda pode ser sorte (36% de chance). Medimos de novo em 90 dias.

O QUE PODE DAR ERRADO
  Um ano ruim em cada vinte custaria mais de R$ 845.669. Com as respostas aprovadas, R$ 311.992.

O QUE PRECISO DE VOCÊS
  Peço para aprovar cinco semanas para a segunda pessoa nas etiquetas. Se a resposta for não, a tela do comercial fica para o trimestre seguinte.
```

Lembre: a melhora foi **escrita por nós** no programa que cria os dados. Ela serve para mostrar como ler um antes e depois, e não que noventa dias rendem isso.

## Melhorou, ou foi sorte?

A função `podeSerSorte` responde com uma brincadeira séria. Ela junta as 238 mudanças em um saco, **embaralha** e separa de novo em dois montes, como se o antes e o depois não existissem. Faz isso cinco mil vezes e conta quantas o acaso deu uma diferença tão grande quanto a real.

| Medida | Antes | Depois | O acaso faria igual em |
| --- | --- | --- | --- |
| Do pronto ao ar | 129 h | 60 h | 0,0% das vezes |
| Mudanças com problema | 19% | 14% | 36,3% das vezes |

O tempo mudou de verdade. Os problemas, talvez. Anunciar os dois com a mesma certeza seria **gastar a confiança** que você levou noventa dias para juntar.

Há mais um cuidado: com mais mudanças por semana, o **número** de problemas subiu, de 17 para 21, embora a parte tenha caído. Quem atende o telefone sentiu mais problemas, e tem razão. Diga antes que alguém pergunte.

## A linha do que piorou

A equipe de pedidos foi de 11% para 19%. O modelo tem um lugar fixo para isso, e um teste confere que ele não fique vazio quando algo piora. Assim, a honestidade **não depende da coragem** de quem escreve naquele dia.

Antes de a linha subir para a diretoria, a equipe de pedidos já a viu e ajudou a explicá-la.

## A notícia ruim

```text modelos/noticia-ruim.md
ASSUNTO: Pedidos da manhã atrasados, próxima notícia às 11h

O QUE ACONTECEU   Desde 8h10, os pedidos novos não chegam ao estoque.
QUEM É ATINGIDO   Cerca de 300 lojas. As entregas que já saíram seguem normais.
O QUE FAZEMOS     Voltamos à versão de ontem. Uma equipe refaz os pedidos parados.
O QUE NÃO SABEMOS A causa. Não vou dar um palpite agora.
PRECISO DE VOCÊ   O atendimento deve avisar as lojas até 10h. Texto pronto abaixo.
PRÓXIMA NOTÍCIA   11h, com ou sem novidade.
```

- **A primeira mensagem sai em minutos**, mesmo sem a causa. O silêncio é preenchido com boatos.
- **“O que não sabemos” tem lugar próprio.** Um palpite dito com pressa vira a versão oficial.
- **A próxima notícia tem hora.** E ela sai na hora, mesmo que seja “continuamos trabalhando”.

## Conversas antes da reunião

Falar com cada pessoa antes de uma decisão difícil é respeitoso: ela lê com calma e pergunta o que não perguntaria em público. Há uma linha clara. Se você conta **a mesma história a todos**, é preparação. Se conta uma versão para cada um, é manipulação, e desmorona na primeira vez em que dois deles almoçam juntos.

> [!nao] Traduzir com susto
>
> “Se não aprovarem, a empresa pode acabar” funciona uma vez. Na segunda, ninguém acredita, nem quando for verdade. Mostre a faixa, a chance e o que acontece se a resposta for não. A diretoria tem o direito de aceitar o risco, com os olhos abertos.

> [!atencao] Uma página deixa muita coisa de fora
>
> Alguém vai pedir detalhes, e eles precisam existir: leve o diagnóstico e as contas, sem projetá-los. E quem decide pode decidir contra você, com informações que você não tem. Registre, **cumpra a decisão** e não diga à equipe que “lá em cima não entendem nada”.
