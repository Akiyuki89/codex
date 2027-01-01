> [!definicao]
>
> Um **emissor de eventos** deixa uma parte do programa avisar outras sem conhecê-las. Com um **mapa de eventos**, um tipo que liga cada **nome** aos **dados** dele, o conferente garante que os dois lados falam a mesma língua.

> [!analogia] O alto-falante e a tabela de avisos
>
> No galpão há um alto-falante. Na parede, uma tabela: "**chegou**: diga o código. **fechou**: não diga nada mais". Quem fala segue a tabela. Quem ouve sabe o que esperar. Se alguém anunciar "chegou" sem o código, está errado, e todo mundo sabe por quê.

```animacao
tabela-de-avisos-ts
```

## Sem mapa

```ts sem.ts
import { EventEmitter } from 'node:events'

const avisos = new EventEmitter()

avisos.on('chegou', (caixa) => console.log(caixa.codigo))
avisos.emit('chegou', 'A1')
avisos.emit('chegu', { codigo: 'A1' })
```

O resultado:

```text saída
undefined
```

Dois erros passaram calados: o dado tinha outro formato, e o nome foi digitado errado.

## Um emissor com mapa

```ts emissor.ts
type Ouvinte<Dados> = (dados: Dados) => void

class Emissor<Mapa extends object> {
  #ouvintes: { [Nome in keyof Mapa]?: Set<Ouvinte<Mapa[Nome]>> } = {}

  ouvir<Nome extends keyof Mapa>(nome: Nome, ouvinte: Ouvinte<Mapa[Nome]>) {
    const grupo = (this.#ouvintes[nome] ??= new Set())
    grupo.add(ouvinte)
    return () => {
      grupo.delete(ouvinte)
    }
  }

  avisar<Nome extends keyof Mapa>(nome: Nome, dados: Mapa[Nome]) {
    this.#ouvintes[nome]?.forEach((ouvinte) => ouvinte(dados))
  }
}

interface Avisos {
  chegou: { codigo: string; peso: number }
  fechou: { hora: number }
}

const avisos = new Emissor<Avisos>()

const parar = avisos.ouvir('chegou', (caixa) => console.log('chegou', caixa.codigo))

avisos.avisar('chegou', { codigo: 'A1', peso: 4 })
parar()
avisos.avisar('chegou', { codigo: 'B2', peso: 9 })
avisos.avisar('fechou', { hora: 18 })
```

O resultado:

```text saída
chegou A1
```

`caixa` não foi anotada: o nome `'chegou'` já disse o que ela é. E `ouvir` devolve uma função para **parar** de ouvir, e por isso a caixa B2 não apareceu.

Os dois enganos do começo agora são pegos:

```ts
avisos.avisar('chegou', 'A1')
avisos.avisar('chegu', { codigo: 'A1', peso: 4 })
```

O resultado:

```text saída
erros.ts:26:25 - error TS2345: Argument of type 'string' is not assignable to parameter of type '{ codigo: string; peso: number; }'.

26 avisos.avisar('chegou', 'A1')
                           ~~~~

erros.ts:27:15 - error TS2345: Argument of type '"chegu"' is not assignable to parameter of type 'keyof Avisos'.

27 avisos.avisar('chegu', { codigo: 'A1', peso: 4 })
                 ~~~~~~~
```

## Com o EventEmitter do Node

Os tipos do Node já aceitam um mapa. Nele, cada evento aponta para a **lista de argumentos**:

```ts node.ts
import { EventEmitter } from 'node:events'

interface Avisos {
  chegou: [codigo: string, peso: number]
  fechou: []
}

const avisos = new EventEmitter<Avisos>()

avisos.on('chegou', (codigo, peso) => console.log(codigo.toLowerCase(), peso + 1))
avisos.emit('chegou', 'A1', 4)
avisos.emit('fechou')
```

O resultado:

```text saída
a1 5
```

## E no navegador?

Um `CustomEvent` comum não liga o nome ao dado. Dá para contar ao conferente aumentando o `WindowEventMap`, com `declare global`. Para avisos **dentro** do seu programa, o emissor acima é mais direto.

| | Chamar uma função | Emitir um evento |
| --- | --- | --- |
| Quem avisa conhece quem ouve | Sim | Não |
| Quantos ouvem | Um | Vários, ou nenhum |
| Dá para seguir pelo editor | Sim | Só procurando o nome |
| Bom para | O fluxo principal | Reações extras: registro, aviso, estatística |

> [!atencao] Evento que ninguém ouve some calado
>
> O conferente garante o formato, e não que **haja** um ouvinte. Se a ação é indispensável, chame uma função.
