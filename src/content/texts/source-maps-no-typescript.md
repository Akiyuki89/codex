> [!definicao]
>
> Um **source map** ("mapa do código") é um arquivo `.js.map` que acompanha o JavaScript gerado. Ele diz: "a linha 5 daqui veio da linha 12 de lá". Com ele, erros e paradas de depuração mostram o arquivo que **você** escreveu.

> [!analogia] O canhoto da etiqueta
>
> Quando a etiqueta é arrancada na saída, o Téo guarda o **canhoto**, com o número da caixa e a prateleira de onde ela veio. Se um cliente liga dizendo "a caixa 5 veio amassada", o canhoto leva direto à prateleira certa. Sem ele, sobra procurar no galpão inteiro.

```animacao
canhoto-da-etiqueta-ts
```

## O problema

Um arquivo com um tipo no topo, que ocupa várias linhas:

```ts entrega.ts
type Caixa = {
  peso: number
  destino: string
  fragil: boolean
}

function despachar(caixa: Caixa) {
  if (caixa.peso > 30) throw new Error(`Pesada demais: ${caixa.peso} kg`)
  return `Saiu para ${caixa.destino}`
}

despachar({ peso: 45, destino: 'Natal', fragil: false })
```

Compile e rode o JavaScript:

```bash
npx tsc --sourceMap entrega.ts
node entrega.js
```

```text saída
Error: Pesada demais: 45 kg
    at despachar (entrega.js:4:15)
```

O erro aponta a **linha 4** do `entrega.js`. No arquivo que você escreveu, a linha 4 é `fragil: boolean`. Não ajuda.

## A solução

O `--sourceMap` já criou o mapa. Falta pedir ao Node.js que o leia:

```bash
node --enable-source-maps entrega.js
```

```text saída
Error: Pesada demais: 45 kg
    at despachar (entrega.ts:8:30)
```

Agora é `entrega.ts`, **linha 8**, a linha certa.

## Como ele funciona

A última linha do JavaScript gerado aponta para o mapa:

```text saída
//# sourceMappingURL=entrega.js.map
```

E o mapa é um JSON com os nomes dos arquivos e uma tabela compacta:

```text saída
{"version":3,"file":"entrega.js","sources":["entrega.ts"],"names":[],"mappings":";AAMA,SAAS,SAAS,CAAC,KAAY;IAC7B,IAAI,KAAK,CAAC,IAAI,GAAG,EAAE;QAAE,MA...
```

Aquela sopa de letras é a tabela de "esta posição veio daquela". Você nunca vai lê-la à mão.

## No navegador

Chrome, Firefox e Safari leem o mapa sozinhos quando as ferramentas de desenvolvedor (F12) estão abertas. Na aba de código aparece o seu `.ts`, e dá para marcar um ponto de parada nele. Vite e Next.js já criam os mapas durante o desenvolvimento.

## As opções parecidas

| Opção | O que faz |
| --- | --- |
| `sourceMap` | Cria o `.js.map` ao lado do `.js` |
| `inlineSourceMap` | Põe o mapa dentro do próprio `.js` |
| `inlineSources` | Guarda também o texto original no mapa |
| `declarationMap` | Liga o `.d.ts` ao `.ts`, para o "ir para a definição" abrir o código real |

## Quando não precisa

Rodando o `.ts` direto no Node.js, as linhas já batem. Ele troca cada etiqueta por **espaços em branco**, e nada muda de lugar:

```text saída
Error: Pesada demais: 45 kg
    at despachar (entrega.ts:8:30)
```

> [!atencao] Mapa publicado mostra o seu código
>
> Se o mapa com o texto original for para o ar, qualquer visitante lê o seu TypeScript, com comentários e tudo. Em geral isso não é um segredo, mas decida de propósito. Muitos times enviam o mapa só para a ferramenta que registra erros.
