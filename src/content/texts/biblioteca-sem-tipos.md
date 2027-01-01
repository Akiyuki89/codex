> [!definicao]
>
> Muitas bibliotecas foram escritas em JavaScript puro e **não trazem tipos**. O programa roda bem, mas o conferente não sabe o que elas oferecem e avisa com o erro **TS7016**.

> [!analogia] O produto sem manual
>
> Chegou ao galpão uma balança importada, **sem manual**. Ela funciona. Mas ninguém sabe o que cada botão faz. O Téo pode: procurar se alguém **já traduziu** o manual; **escrever** um bilhete com os dois botões que usa; ou colar um aviso: "**use por sua conta**".

```animacao
produto-sem-manual-ts
```

## O aviso

Neste artigo, `balanca` é um pacote pequeno que criamos para o exemplo, só com JavaScript.

```ts usa.ts
import { pesar } from 'balanca'

const leitura = pesar('A1')
console.log(leitura.peso)
```

O resultado:

```text saída
usa.ts:1:23 - error TS7016: Could not find a declaration file for module 'balanca'. 'node_modules/balanca/index.js' implicitly has an 'any' type.
  Try `npm i --save-dev @types/balanca` if it exists or add a new declaration (.d.ts) file containing `declare module 'balanca';`

1 import { pesar } from 'balanca'
                        ~~~~~~~~~
```

A mensagem já traz as duas primeiras saídas.

## Saída 1: alguém já fez

Procure o mesmo nome com `@types/` na frente:

```bash
npm install --save-dev @types/balanca
```

Há milhares de pacotes assim. Se existir, acabou: o aviso some sem mais nada.

## Saída 2: escrever o que você usa

Não é preciso descrever a biblioteca inteira. Crie um arquivo `.d.ts` no projeto, só com as funções que você chama:

```ts balanca.d.ts
declare module 'balanca' {
  export interface Leitura {
    codigo: string
    peso: number
  }

  export function pesar(codigo: string, opcoes?: { dobro?: boolean }): Leitura
}
```

O resultado:

```text saída
4
```

E o que você não descreveu fica proibido, o que é bom:

```ts esquecida.ts
import { zerar } from 'balanca'

zerar()
```

O resultado:

```text saída
esquecida.ts:1:10 - error TS2305: Module '"balanca"' has no exported member 'zerar'.

1 import { zerar } from 'balanca'
           ~~~~~
```

Para saber o que escrever, abra a documentação ou o código do pacote. Não chute.

## Saída 3: calar o aviso

Uma linha só, sem corpo:

```ts
declare module 'balanca'
```

Tudo que vier da biblioteca vira `any`. Serve para destravar hoje. Deixe um comentário com a pendência.

## Saída 4: uma porta sua

Em qualquer dos casos, vale ter **um arquivo só** que fala com a biblioteca:

```ts minhabalanca.ts
import { pesar } from 'balanca'

export function pesoEmQuilos(codigo: string): number {
  const leitura: unknown = pesar(codigo)

  if (typeof leitura === 'object' && leitura !== null && 'peso' in leitura) {
    if (typeof leitura.peso === 'number') return leitura.peso
  }
  throw new Error(`a balança respondeu algo estranho para ${codigo}`)
}

console.log(pesoEmQuilos('A1'))
```

O resultado:

```text saída
4
```

O resto do projeto importa `pesoEmQuilos`, com tipo certo. O dia em que a biblioteca mudar, só este arquivo muda.

## Qual escolher

```ramos
O pacote não tem tipos. E agora?
Existe @types dele -> Instale
Uso poucas funções -> Escreva um .d.ts pequeno
Preciso entregar hoje -> declare module sem corpo, com um lembrete
É antigo, abandonado e sem tipos -> Procure um substituto
```

> [!atencao] O .d.ts é uma promessa, e não uma conferência
>
> Se você escrever que `pesar` devolve um número, e ela devolver um objeto, o conferente acredita em você. Teste com a biblioteca de verdade.
