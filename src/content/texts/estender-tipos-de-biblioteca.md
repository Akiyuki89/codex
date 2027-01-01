> [!definicao]
>
> **Aumentar um módulo** é acrescentar campos a uma interface que pertence a **outro pacote**. Você escreve `declare module 'pacote'` e repete o nome da interface, só com a novidade.

> [!analogia] O adendo ao manual
>
> A balança veio com um manual impresso. O Téo instalou nela uma lâmpada extra. Ele não reimprime o manual: cola **uma folha a mais** no fim. "Este galpão tem também: lâmpada". Quem lê o manual lê o adendo junto. O fabricante não fica sabendo.

```animacao
adendo-ao-manual-ts
```

## O problema

O pacote de exemplo `esteira` avisa quando um volume passa. Nós queremos anotar **quem conferiu** no próprio volume:

```ts usa.ts
import { aoPassar } from 'esteira'

aoPassar((volume) => {
  volume.conferidoPor = 'Lia'
  console.log(volume)
})
```

O resultado:

```text saída
usa.ts:4:10 - error TS2339: Property 'conferidoPor' does not exist on type 'Volume'.

4   volume.conferidoPor = 'Lia'
           ~~~~~~~~~~~~
```

## O adendo

```ts esteira-extra.d.ts
import 'esteira'

declare module 'esteira' {
  interface Volume {
    conferidoPor?: string
  }
}
```

O resultado:

```text saída
{ codigo: 'A1', conferidoPor: 'Lia' }
```

Três cuidados nesse arquivo:

- **O import no alto.** Ele faz do arquivo um módulo. Sem ele, `declare module` **substitui** o pacote inteiro em vez de somar.
- **O campo opcional.** A biblioteca não sabe dele e vai criar volumes sem ele.
- **O nome exato** da interface, igual ao do pacote.

Veja o que acontece sem o import:

```ts substitui.d.ts
declare module 'esteira' {
  interface Volume {
    conferidoPor?: string
  }
}
```

O resultado:

```text saída
usa.ts:1:10 - error TS2305: Module '"esteira"' has no exported member 'aoPassar'.

1 import { aoPassar } from 'esteira'
           ~~~~~~~~

usa.ts:3:11 - error TS7006: Parameter 'volume' implicitly has an 'any' type.

3 aoPassar((volume) => {
            ~~~~~~
```

O pacote, para o conferente, passou a ter **só** aquilo.

## Só acrescenta

```ts troca.ts
import 'esteira'

declare module 'esteira' {
  interface Volume {
    codigo: number
  }
}
```

O resultado:

```text saída
troca.ts:5:5 - error TS2717: Subsequent property declarations must have the same type.  Property 'codigo' must be of type 'string', but here has type 'number'.

5     codigo: number
      ~~~~~~

  node_modules/esteira/index.d.ts:2:3 - 'codigo' was also declared here.
    2   codigo: string
        ~~~~~~
```

E só funciona com **`interface`**. Um `type` do pacote não pode ser aumentado. Também não dá para criar uma exportação padrão nova.

## O caso mais famoso

No Express, quase todo projeto põe o usuário logado dentro do pedido:

```ts
declare global {
  namespace Express {
    interface Request {
      usuario?: { id: string }
    }
  }
}

export {}
```

O Express deixou esse espaço **de propósito**. Outras bibliotecas fazem igual, com interfaces vazias à espera do seu adendo. A documentação de cada uma diz qual aumentar. Este trecho não foi executado aqui; veja o artigo de TypeScript no Express.

## Alternativas

| Saída | Quando |
| --- | --- |
| Aumentar o módulo | O campo fica **dentro** do objeto da biblioteca |
| `type MeuVolume = Volume & { conferidoPor: string }` | Só algumas funções precisam |
| Um `Map` com o volume como chave | Você não quer mexer no objeto |

> [!atencao] Vale para o projeto inteiro
>
> O campo aparece em **todo** `Volume`, mesmo onde ninguém o preencheu. Deixe-o opcional e confira antes de usar.
