> [!definicao]
>
> Ao escrever `class Caixa`, você ganha **duas coisas** com um nome só: um **valor**, a classe que se usa com `new`, e um **tipo**, que descreve os objetos que ela cria.

> [!analogia] Fôrma e bolo
>
> "Bolo" é o que sai do forno. "**Fôrma** de bolo" é a ferramenta. Quem pede um bolo não aceita a fôrma, e quem vai assar precisa da fôrma, e não de um bolo pronto. Em TypeScript, `Caixa` é o bolo e `typeof Caixa` é a fôrma.

```animacao
forma-e-bolo-ts
```

## Os dois usos

```ts usos.ts
class Caixa {
  static material = 'papelão'
  peso = 4
}

function pesar(caixa: Caixa) {
  return caixa.peso
}

function fabricar(Modelo: typeof Caixa) {
  return `${new Modelo().peso} kg de ${Modelo.material}`
}

console.log(pesar(new Caixa()))
console.log(fabricar(Caixa))
```

O resultado:

```text saída
4
4 kg de papelão
```

Trocando os dois:

```ts trocado.ts
class Caixa {
  static material = 'papelão'
  peso = 4
}

const pesar = (caixa: Caixa) => caixa.peso
const fabricar = (Modelo: typeof Caixa) => new Modelo()

pesar(Caixa)
fabricar(new Caixa())
```

O resultado:

```text saída
trocado.ts:9:7 - error TS2741: Property 'peso' is missing in type 'typeof Caixa' but required in type 'Caixa'.

9 pesar(Caixa)
        ~~~~~

  trocado.ts:3:3 - 'peso' is declared here.
    3   peso = 4
        ~~~~

  trocado.ts:9:7 - Did you mean to use 'new' with this expression?
    9 pesar(Caixa)
            ~~~~~

trocado.ts:10:10 - error TS2739: Type 'Caixa' is missing the following properties from type 'typeof Caixa': material, prototype

10 fabricar(new Caixa())
            ~~~~~~~~~~~
```

| Escrita | Quer dizer |
| --- | --- |
| `caixa: Caixa` | Um objeto criado pela classe |
| `Modelo: typeof Caixa` | A classe, com os estáticos |
| `InstanceType<typeof Caixa>` | De volta ao objeto |

## O formato é que conta

Duas classes sem parentesco, com os mesmos campos públicos, trocam de lugar:

```ts formato.ts
class Caixa {
  peso = 4
}

class Gato {
  peso = 5
}

const caixa: Caixa = new Gato()
console.log(caixa.peso, caixa instanceof Caixa)
```

O resultado:

```text saída
5 false
```

O conferente aceitou um gato na prateleira das caixas. Já o `instanceof`, que pergunta com o programa rodando, respondeu `false`. Em Java ou C#, essa troca nem compilaria.

## Um campo private quebra a igualdade

```ts quebra.ts
class Caixa {
  private lacre = true
  peso = 4
}

class Gato {
  private lacre = true
  peso = 5
}

const caixa: Caixa = new Gato()
const solta: Caixa = { peso: 3 }
```

O resultado:

```text saída
quebra.ts:11:7 - error TS2322: Type 'Gato' is not assignable to type 'Caixa'.
  Types have separate declarations of a private property 'lacre'.

11 const caixa: Caixa = new Gato()
         ~~~~~

quebra.ts:12:7 - error TS2741: Property 'lacre' is missing in type '{ peso: number; }' but required in type 'Caixa'.

12 const solta: Caixa = { peso: 3 }
         ~~~~~

  quebra.ts:2:11 - 'lacre' is declared here.
    2   private lacre = true
                ~~~~~
```

Com um campo `private`, `protected` ou `#`, só objetos **daquela** classe, ou de filhas, servem. É um jeito de fazer a classe valer pelo nome, e não só pelo formato.

## Classe vazia aceita tudo

```ts vazia.ts
class Evento {}

const evento: Evento = 42
console.log(evento)
```

O resultado:

```text saída
42
```

Ela pede zero campos, e qualquer valor cumpre. Dê pelo menos um campo a cada classe que for usada como tipo.

## Importar só o tipo

Se um arquivo só usa `Caixa` como tipo, `import type { Caixa } from './caixa.js'` evita carregar a classe de verdade. Mas aí `new Caixa()` e `instanceof Caixa` ficam proibidos nele.

> [!atencao] Um JSON não vira classe
>
> `JSON.parse(texto) as Caixa` tem a etiqueta de `Caixa`, mas é um objeto comum: sem métodos, e `instanceof` responde `false`. Crie o objeto com `new`, passando os dados conferidos.
