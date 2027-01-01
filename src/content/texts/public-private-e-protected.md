> [!definicao]
>
> **Modificadores de acesso** dizem quem pode usar um campo ou método. **`public`**: qualquer um. **`private`**: só o código da própria classe. **`protected`**: a classe e as suas filhas.

> [!analogia] Balcão, depósito e sala da família
>
> O **balcão** é aberto a todos (`public`). O **cofre** só o Téo abre (`private`). E há uma **sala da família** (`protected`): os filhos do Téo, que tocam as filiais, entram; o público, não. Se o Téo trocar o cofre de lugar, nenhum cliente percebe.

```animacao
balcao-cofre-e-sala-ts
```

## As três portas

```ts cofre.ts
class Caixa {
  readonly codigo: string
  private peso: number
  protected selos: string[] = []

  constructor(codigo: string, peso: number) {
    this.codigo = codigo
    this.peso = peso
  }

  estaPesada() {
    return this.peso > 30
  }
}

const caixa = new Caixa('A1', 45)
console.log(caixa.codigo, caixa.estaPesada())
```

O resultado:

```text saída
A1 true
```

`codigo` não tem palavra de acesso: é `public`. `peso` só é lido pelos métodos da própria classe.

Batendo nas portas fechadas:

```ts portas.ts
class Caixa {
  private peso = 45
  protected selos: string[] = []
}

const caixa = new Caixa()
caixa.peso
caixa.selos
```

O resultado:

```text saída
portas.ts(7,7): error TS2341: Property 'peso' is private and only accessible within class 'Caixa'.
portas.ts(8,7): error TS2445: Property 'selos' is protected and only accessible within class 'Caixa' and its subclasses.
```

## A filha entra na sala

```ts filha.ts
class Caixa {
  private peso = 45
  protected selos: string[] = []
}

class CaixaDeVidro extends Caixa {
  marcar() {
    this.selos.push('frágil')
    return this.peso
  }
}
```

O resultado:

```text saída
filha.ts:9:17 - error TS2341: Property 'peso' is private and only accessible within class 'Caixa'.

9     return this.peso
                  ~~~~
```

`selos` passou, porque é `protected`. `peso` não: `private` vale só **dentro de Caixa**, e nem a filha entra.

| | Fora | Classe filha | A própria classe |
| --- | --- | --- | --- |
| `public` | Sim | Sim | Sim |
| `protected` | Não | Sim | Sim |
| `private` | Não | Não | Sim |

## Para que serve esconder

Não é por segredo. É por **liberdade**. Hoje o peso está em quilos. Amanhã você decide guardar em gramas. Se `peso` fosse público, todo o programa teria de mudar. Sendo privado, só o miolo da classe muda, e `estaPesada()` continua respondendo igual.

**Como decidir**

```fluxo
Comece com private | O mais fechado
Alguém de fora precisa? | Ofereça um método, e não o campo
Uma filha precisa? | protected
É parte do contrato? | public
```

## Outra caixa da mesma classe enxerga

`private` é por **classe**, e não por objeto. Um método de `Caixa` lê o peso de **outra** caixa:

```ts outra.ts
class Caixa {
  private peso: number

  constructor(peso: number) {
    this.peso = peso
  }

  maisPesadaQue(outra: Caixa) {
    return this.peso > outra.peso
  }
}

console.log(new Caixa(9).maisPesadaQue(new Caixa(4)))
```

O resultado:

```text saída
true
```

É útil para comparar e somar.

> [!nao] Escrever public ou não?
>
> É o padrão, e a maioria não escreve. Algumas equipes escrevem sempre, para deixar claro que foi uma escolha. Siga o costume do projeto.

> [!atencao] Não é proteção de segurança
>
> Estas palavras somem no JavaScript. Com o programa rodando, o campo é comum e qualquer código o lê. Para esconder de verdade, existe o `#`, que é do próprio JavaScript. E senha não se guarda em campo nenhum do navegador.
