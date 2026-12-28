> [!definicao]
>
> O **fator de ônibus** é quantas pessoas precisariam faltar para um sistema ficar sem ninguém que o entenda. O nome é de mau gosto, e a ideia é boa: quando a resposta é **uma**, o problema não é a pessoa. É a empresa, que deixou tudo nas costas dela.

> [!analogia] O sineiro da cidade
>
> Só o seu Olavo sabe tocar os sinos da matriz. Todo mundo acha isso bonito. Faz onze anos que ele não visita a filha, porque domingo tem missa. No dia em que o padre pede que ele **ensine dois jovens**, ele estranha: “vão me trocar?”. O padre mostra a passagem de ônibus que comprou para ele.

```animacao
sineiro-da-cidade-rei
```

## O mapa

```ts contas/conhecimento.ts
import { area } from "./comum.ts";

// O mapa é sobre os sistemas, e não uma nota para as pessoas.
export function mapa(sistemas = area.sistemas) {
  const pessoas = [...new Set(Object.values(sistemas).flat())].sort();
  return {
    sozinhos: Object.entries(sistemas).filter(([, quem]) => quem.length === 1).map(([sistema]) => sistema),
    seFaltar: pessoas.map((p) => ({
      pessoa: p,
      ninguemSabe: Object.entries(sistemas).filter(([, quem]) => quem.length === 1 && quem[0] === p).map(([s]) => s),
      sobraUma: Object.entries(sistemas).filter(([, quem]) => quem.length === 2 && quem.includes(p)).map(([s]) => s),
    })).filter((x) => x.ninguemSabe.length + x.sobraUma.length > 0).sort((a, b) => b.ninguemSabe.length - a.ninguemSabe.length),
  };
}
if (import.meta.main) {
  const { sozinhos, seFaltar } = mapa();
  console.log(`${sozinhos.length} de ${Object.keys(area.sistemas).length} sistemas dependem de uma pessoa: ${sozinhos.join(", ")}`);
  for (const f of seFaltar) console.log(`Se ${f.pessoa} faltar: ${f.ninguemSabe.length ? `ninguém sabe ${f.ninguemSabe.join(" e ")}` : "nada para"}${f.sobraUma.length ? `; sobra uma pessoa em ${f.sobraUma.join(" e ")}` : ""}`);
}
```

```text
2 de 7 sistemas dependem de uma pessoa: etiquetas, acessos
Se Elisa faltar: ninguém sabe etiquetas e acessos; sobra uma pessoa em notas fiscais
Se Fábio faltar: nada para; sobra uma pessoa em rotas de entrega
Se Gina faltar: nada para; sobra uma pessoa em rotas de entrega
Se Hugo faltar: nada para; sobra uma pessoa em notas fiscais e relatórios
Se Karen faltar: nada para; sobra uma pessoa em relatórios
```

Os nomes são inventados. O que o mapa mostra é comum: **uma pessoa aparece em três sistemas, e em dois está sozinha**, e o organograma não diz nada sobre isso.

Este arquivo fica com a liderança e com as pessoas citadas. Para a diretoria vai o resumo, “2 de 7 sistemas dependem de uma pessoa”, sem nome. Um teste do projeto confere isso.

## A conversa com a Elisa

O mapa pode ser lido de duas maneiras. “Elisa é um risco” é uma delas, e quem ouvir isso vai começar a procurar emprego. A outra é a verdadeira: **Elisa está segurando algo que deveria ter mais mãos**.

| Em vez de | Diga |
| --- | --- |
| “Precisamos reduzir a dependência de você” | “Você não consegue tirar férias tranquila. Quero resolver isso” |
| “Documente tudo até sexta” | “Escolha com quem você gostaria de dividir as etiquetas. O que sai da sua lista para dar tempo?” |
| “É só por garantia” | “Se algo acontecer com você, a empresa para. É um erro nosso, e não seu” |

A pergunta que ela não fará em voz alta é “vou ser demitida depois de ensinar?”. Responda **antes** que ela pergunte, e só diga o que você pode cumprir. Se houver um corte planejado e você não puder falar, não prometa o contrário.

O combinado precisa de tempo reservado. Ensinar por cima do trabalho normal vira hora extra, e a segunda pessoa nunca se forma. É por isso que as cinco semanas estão **na fila de prioridades**.

## A conversa individual

```text modelos/conversa-individual.md
CONVERSA INDIVIDUAL                                   30 minutos, a cada duas semanas

A pauta é da pessoa. A minha parte vem no fim.

  Como você está? E a carga de trabalho, de 1 a 5?
  O que está travado, e onde eu posso ajudar?
  O que você aprendeu ou quer aprender?
  Algo que eu fiz atrapalhou?

MINHA PARTE
  Um elogio com fato:      "Na terça, você avisou antes de publicar, e evitou um retrabalho."
  Uma correção com fato:   "O prazo passou dois dias, e eu soube pelo cliente. O que houve?"
  O combinado de cada um, com data.

REGRAS
  Correção é em particular, perto do dia, sobre o que aconteceu. Nunca sobre quem a pessoa é.
  O que é dito aqui não vira história para outra pessoa.
  Se eu não puder contar algo, digo "não posso contar". Não invento uma versão.
```

A pauta é da pessoa. Se os trinta minutos virarem cobrança de tarefa, ela vai trazer só tarefas, e você será o último a saber do resto.

Um roteiro para a correção, em quatro passos: o fato, o efeito, a pergunta e o combinado.

> “Na terça, a mudança foi ao ar sem aviso. O atendimento ficou uma hora sem resposta para dar aos clientes. O que aconteceu? … Então, da próxima vez, você avisa no canal antes. Combinado?”

A pergunta no meio não é enfeite. Metade das vezes a resposta muda a conversa: o aviso foi mandado, para um canal que ninguém lê.

## O que não fazemos

- Não contamos a um o que o outro disse em particular, nem para “ajudar”.
- Não criamos disputa entre equipes para ver quem rende mais.
- Não elogiamos para amaciar um pedido que vem depois.
- Não usamos o silêncio como castigo.

Além de errado, nada disso resiste ao tempo: **as pessoas conversam entre si**, e a confiança perdida custa mais do que qualquer resultado que a manobra trouxe.

> [!nao] A conversa que é sempre desmarcada
>
> Cancelar a conversa individual três vezes diz, sem palavras, que ela não importa. Se a agenda não aguenta uma por semana, marque a cada duas e cumpra. Quinze minutos que acontecem valem mais do que uma hora que não.

> [!atencao] Nem tudo se resolve conversando
>
> Assédio, discriminação, fraude e risco à saúde não são assunto de conversa individual com roteiro. Eles têm canal próprio, com o RH ou a ouvidoria, e você é obrigado a acionar. Também existe quem não queira ensinar, ou não consiga. Aí a decisão é outra, e merece ajuda de quem entende de gestão de pessoas.
