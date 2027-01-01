> [!definicao]
>
> Um método que termina com `return this` devolve **o próprio objeto**, e dá para chamar outro em seguida: `caixa.pesar(4).selar('frágil')`. O **tipo `this`**, no lugar do retorno, quer dizer "**a mesma classe de quem chamou**", seja a mãe ou uma filha.

> [!analogia] Passar a caixa de mão em mão
>
> Na bancada, um pesa e **devolve a mesma caixa**; o próximo sela e devolve; o outro fecha. Ninguém larga a caixa no chão entre um passo e outro. Agora imagine que alguém pega uma caixa refrigerada e devolve dizendo "está aqui, **uma caixa**". Ela continua refrigerada, mas quem ouviu só "uma caixa" não procura mais o termostato.

```animacao
de-mao-em-mao-ts
```

## A corrente

```ts corrente.ts
class Caixa {
  peso = 0
  selos: string[] = []

  pesar(peso: number) {
    this.peso = peso
    return this
  }

  selar(selo: string) {
    this.selos.push(selo)
    return this
  }
}

const caixa = new Caixa().pesar(4).selar('frágil').selar('urgente')
console.log(caixa)
```

O resultado:

```text saída
Caixa { peso: 4, selos: [ 'frágil', 'urgente' ] }
```

Sem anotar nada, o TypeScript deduz que `pesar` devolve `this`.

## A corrente quebrada

Alguém "melhora" o código e anota o retorno com o nome da classe:

```ts quebrada.ts
class Caixa {
  peso = 0

  pesar(peso: number): Caixa {
    this.peso = peso
    return this
  }
}

class Refrigerada extends Caixa {
  graus = 0

  esfriar(graus: number): Refrigerada {
    this.graus = graus
    return this
  }
}

new Refrigerada().esfriar(-5).pesar(4)
new Refrigerada().pesar(4).esfriar(-5)
```

O resultado:

```text saída
quebrada.ts:20:28 - error TS2339: Property 'esfriar' does not exist on type 'Caixa'.

20 new Refrigerada().pesar(4).esfriar(-5)
                              ~~~~~~~
```

Depois de `pesar`, o tipo virou `Caixa`, e `esfriar` sumiu. O objeto é o mesmo: só a **etiqueta** ficou mais pobre.

## O conserto: this como tipo

```ts inteira.ts
class Caixa {
  peso = 0

  pesar(peso: number): this {
    this.peso = peso
    return this
  }
}

class Refrigerada extends Caixa {
  graus = 0

  esfriar(graus: number): this {
    this.graus = graus
    return this
  }
}

const sorvete = new Refrigerada().pesar(4).esfriar(-5)
//    ^?
console.log(sorvete.peso, sorvete.graus)
```

O resultado:

```text saída
const sorvete: Refrigerada
4 -5
```

| Retorno | Na mãe | Chamado pela filha |
| --- | --- | --- |
| `: Caixa` | `Caixa` | `Caixa`, perdeu a filha |
| `: this` | `Caixa` | `Refrigerada` |
| Sem anotar, com `return this` | `Caixa` | `Refrigerada` |

## Como parâmetro

`this` também pode ser o tipo de um argumento: "só aceito alguém **da minha classe**".

```ts igual.ts
class Caixa {
  peso = 4

  mesmoPesoQue(outra: this) {
    return this.peso === outra.peso
  }
}

class Refrigerada extends Caixa {
  graus = 0
}

new Refrigerada().mesmoPesoQue(new Caixa())
```

O resultado:

```text saída
igual.ts:13:32 - error TS2741: Property 'graus' is missing in type 'Caixa' but required in type 'Refrigerada'.

13 new Refrigerada().mesmoPesoQue(new Caixa())
                                  ~~~~~~~~~~~

  igual.ts:10:3 - 'graus' is declared here.
    10   graus = 0
         ~~~~~
```

## Devolver this ou uma cópia?

`return this` **muda** o objeto original. Se outra parte do programa o segurava, ela também vê a mudança. Para objetos que não deveriam mudar, devolva um novo: `return new Caixa(...)`. A escrita em corrente funciona igual.

Nesse caso, o tipo `this` não serve: um `new Caixa()` não é "a classe de quem chamou", e o conferente recusa.

> [!nao] Onde você já viu
>
> Bibliotecas de consulta a bancos, como em `consulta.onde(...).ordenar(...)`, e de validação usam essa escrita o tempo todo.

> [!atencao] Corrente comprida esconde o erro
>
> Se um passo no meio falha, a linha do erro é uma só para dez chamadas. Quebre a linha a cada ponto: o rastro do erro passa a apontar o passo certo.
