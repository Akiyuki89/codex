> [!definicao]
>
> Usar TypeScript é uma **troca**. Você escreve um pouco mais agora e, em troca, recebe avisos cedo e um editor que conhece o projeto. A troca compensa em muitos casos, mas não em todos.

> [!analogia] Etiquetar ou não etiquetar
>
> Para levar uma sacola até o vizinho, o Téo não imprime etiqueta: ele sabe o que tem dentro e chega em dois minutos. Para quarenta caixas, três funcionários e uma entrega em outro estado, **sem etiqueta ninguém se acha**. O trabalho de etiquetar é o mesmo nos dois casos. O que muda é o tamanho do problema evitado.

```animacao
sacola-ou-quarenta-caixas-ts
```

## Os dois lados

| Você ganha | Você paga |
| --- | --- |
| Erros vistos antes de rodar | Tempo para aprender os tipos |
| Editor que completa e renomeia | Um arquivo de configuração a mais |
| Código que se explica | Linhas a mais em alguns trechos |
| Mudanças grandes com menos medo | Bibliotecas antigas podem não ter tipos |

## Como decidir

```ramos
Este código vai durar?
Não, uso hoje e apago -> JavaScript já resolve
Sim, mas é pequeno e só meu -> TypeScript se você já conhece
Sim, e vai crescer ou ter mais gente -> TypeScript desde o começo
Já existe e é grande -> TypeScript aos poucos, arquivo por arquivo
```

## O preço em linhas

O custo de digitação costuma ser menor do que se imagina. Veja uma função com as etiquetas necessárias:

```ts etiqueta.ts
type Caixa = { peso: number; destino: string }

function descrever(caixas: Caixa[]) {
  const total = caixas.reduce((soma, caixa) => soma + caixa.peso, 0)
  const cidades = caixas.map((caixa) => caixa.destino)

  return `${caixas.length} caixas, ${total} kg, para ${cidades.join(' e ')}`
}

console.log(descrever([{ peso: 2, destino: 'Recife' }, { peso: 5, destino: 'Natal' }]))
```

O resultado:

```text saída
2 caixas, 7 kg, para Recife e Natal
```

Só há tipo na primeira linha e no parâmetro. O resto (`total`, `cidades`, o retorno) o TypeScript **descobriu sozinho**. Isso se chama inferência.

## O meio-termo

Dá para ter parte do benefício sem trocar de linguagem. O comentário `// @ts-check` no topo de um arquivo `.js` liga o conferente só ali:

```js sacola.js
// @ts-check

/** @param {number} peso */
function calcularFrete(peso) {
  return peso * 3
}

calcularFrete('dois')
```

O resultado:

```text saída
sacola.js:8:15 - error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.

8 calcularFrete('dois')
                ~~~~~~
```

O arquivo continua sendo JavaScript puro. O tipo foi escrito dentro de um comentário, no formato chamado JSDoc.

## Sinais de que está pesando demais

- O tipo de uma função é maior que a função.
- A equipe espalha `any` (a etiqueta "qualquer coisa") para se livrar dos erros.
- Ninguém sabe explicar um tipo que todos copiam.

Nesses casos, o remédio é usar **tipos mais modestos**. Raramente é abandonar o TypeScript.

> [!nao] O mercado pesa na decisão
>
> Muitos frameworks já criam projetos novos em TypeScript: Angular e NestJS, por exemplo, são escritos nele. Saber ler tipos ajuda até quem programa em JavaScript, porque a documentação das bibliotecas costuma usá-los.

> [!atencao] TypeScript meio ligado engana
>
> Um projeto cheio de `any` tem o custo e quase nenhum ganho: parece conferido, mas não está. Se for usar, deixe o modo `strict` ligado.
