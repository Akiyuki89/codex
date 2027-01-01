> [!definicao]
>
> Um **decorador** é uma **função** que você aplica a uma classe, a um método ou a um campo escrevendo **`@nome`** logo antes. Ela recebe aquele pedaço e pode **observá-lo**, **trocá-lo** ou **embrulhá-lo**.

> [!analogia] O carimbo "registrar"
>
> O Téo cola em algumas tarefas um adesivo: "**@registrar**". Quem executa a tarefa não muda nada. Mas, por causa do adesivo, um ajudante anota a hora **antes** e **depois**. Para deixar de registrar, tire o adesivo. A tarefa continua igual.

```animacao
adesivo-registrar-ts
```

## Sem decorador

```ts sem.ts
class Balanca {
  pesar(codigo: string) {
    console.log('-> pesar', codigo)
    const peso = codigo.length * 2
    console.log('<- pesar', peso)
    return peso
  }

  zerar() {
    console.log('-> zerar')
    console.log('<- zerar')
  }
}

new Balanca().pesar('A1')
```

O resultado:

```text saída
-> pesar A1
<- pesar 4
```

O registro se repete em todo método e esconde o que importa, que é uma conta de uma linha.

## Com decorador

```ts com.ts
function registrar<This, Args extends unknown[], Saida>(
  original: (this: This, ...args: Args) => Saida,
  contexto: ClassMethodDecoratorContext,
) {
  const nome = String(contexto.name)

  return function (this: This, ...args: Args): Saida {
    console.log('->', nome, ...args)
    const saida = original.apply(this, args)
    console.log('<-', nome, saida)
    return saida
  }
}

class Balanca {
  @registrar
  pesar(codigo: string) {
    return codigo.length * 2
  }

  @registrar
  zerar() {
    return 'pronta'
  }
}

const balanca = new Balanca()
balanca.pesar('A1')
balanca.zerar()
```

O resultado:

```text saída
-> pesar A1
<- pesar 4
-> zerar
<- zerar pronta
```

`registrar` recebeu o método original e devolveu **outro** no lugar dele. Esse outro chama o original no meio.

## As peças

| Peça | O que é |
| --- | --- |
| `original` | O método que foi decorado |
| `contexto.name` | O nome dele |
| `contexto.kind` | O que foi decorado: `'method'`, `'class'`, `'field'`... |
| `contexto.static` | Se é da classe, e não do objeto |
| O que você devolve | O substituto. Sem devolver nada, fica o original |

Os parâmetros de tipo servem para o método decorado **manter a assinatura**. Veja:

```text saída
comerro.ts:29:15 - error TS2345: Argument of type 'number' is not assignable to parameter of type 'string'.

29 balanca.pesar(42)
                 ~~
```

## Quando ele roda

Uma vez, na **criação da classe**, mesmo que ninguém use `new`:

```ts quando.ts
function avisar(_original: unknown, contexto: ClassMethodDecoratorContext) {
  console.log('decorando', String(contexto.name))
}

console.log('antes da classe')

class Balanca {
  @avisar
  pesar() {
    console.log('pesando')
  }
}

console.log('depois da classe')
new Balanca().pesar()
```

O resultado:

```text saída
antes da classe
decorando pesar
depois da classe
pesando
```

## Decoradores e o Node

O Node 26 roda TypeScript apagando os tipos, mas ainda **não conhece** a arroba:

```text saída
SyntaxError: Invalid or unexpected token
```

Por isso os exemplos usam o `tsx`, que converte o decorador. O `tsc` também converte, no alvo padrão. Os decoradores já estão em fase avançada no processo de padronização do JavaScript, e navegadores e Node ainda vão recebê-los.

> [!atencao] Parece mágica, e isso custa
>
> Quem lê `@registrar` não vê o que acontece. Use nomes claros e poucos decoradores. Para duas ou três funções, chamar uma função comum, `registrar(pesar)`, é mais direto.
