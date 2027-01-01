> [!definicao]
>
> Uma **classe abstrata** é um molde **incompleto**. Ela traz parte do código pronta e deixa métodos **em aberto**, marcados com `abstract`. Não se cria um objeto dela: só das filhas que completarem o que falta.

> [!analogia] O roteiro com uma linha em branco
>
> O Téo tem um roteiro de entrega: "1. conferir a etiqueta. 2. **________**. 3. colher a assinatura." Os passos 1 e 3 são iguais para todos. O 2 depende: a moto pega a avenida, o barco desce o rio. Ninguém faz uma entrega com a linha em branco. Cada transportador recebe o roteiro e **preenche a sua**.

```animacao
linha-em-branco-ts
```

## O roteiro em código

```ts roteiro.ts
abstract class Entrega {
  abstract readonly nome: string
  abstract transportar(destino: string): string

  executar(destino: string) {
    console.log('confere a etiqueta')
    console.log(`${this.nome}: ${this.transportar(destino)}`)
    console.log('colhe a assinatura')
  }
}

class DeMoto extends Entrega {
  readonly nome = 'moto'

  transportar(destino: string) {
    return `pela avenida até ${destino}`
  }
}

new DeMoto().executar('Olinda')
```

O resultado:

```text saída
confere a etiqueta
moto: pela avenida até Olinda
colhe a assinatura
```

`executar` foi escrito **uma vez**, na mãe, e usa um método que ela mesma não tem.

## O que o conferente cobra

```ts cobra.ts
abstract class Entrega {
  abstract transportar(destino: string): string
}

new Entrega()

class DeBarco extends Entrega {}
```

O resultado:

```text saída
cobra.ts:5:1 - error TS2511: Cannot create an instance of an abstract class.

5 new Entrega()
  ~~~~~~~~~~~~~

cobra.ts:7:7 - error TS2515: Non-abstract class 'DeBarco' does not implement inherited abstract member transportar from class 'Entrega'.

7 class DeBarco extends Entrega {}
        ~~~~~~~
```

Não se cria a incompleta, e a filha precisa preencher a linha em branco.

## Ela serve como tipo

Uma lista de `Entrega` aceita qualquer filha:

```ts lista.ts
abstract class Entrega {
  abstract prazo(km: number): number
}

class DeMoto extends Entrega {
  prazo(km: number) {
    return km / 40
  }
}

class DeBarco extends Entrega {
  prazo(km: number) {
    return km / 10
  }
}

const opcoes: Entrega[] = [new DeMoto(), new DeBarco()]

for (const opcao of opcoes) {
  console.log(opcao.constructor.name, opcao.prazo(20), 'h')
}
```

O resultado:

```text saída
DeMoto 0.5 h
DeBarco 2 h
```

## Receber a classe em si

Para aceitar "qualquer filha que se possa criar", use a assinatura de construtor:

```ts recebe.ts
abstract class Entrega {
  abstract nome: string
}

class DeMoto extends Entrega {
  nome = 'moto'
}

function criar(Tipo: new () => Entrega) {
  return new Tipo().nome
}

console.log(criar(DeMoto))
criar(Entrega)
```

O resultado:

```text saída
recebe.ts:14:7 - error TS2345: Argument of type 'typeof Entrega' is not assignable to parameter of type 'new () => Entrega'.
  Cannot assign an abstract constructor type to a non-abstract constructor type.

14 criar(Entrega)
         ~~~~~~~
```

A abstrata não cabe em `new () =>`, porque não se pode criá-la. Existe `abstract new () => Entrega` para quando você só quer **citar** a classe, sem criar.

## Comparando

| | Classe comum | Classe abstrata | Interface |
| --- | --- | --- | --- |
| Pode usar `new` | Sim | Não | Não |
| Tem código pronto | Sim | Sim | Não |
| Exige métodos | Não | Sim | Sim |
| Existe no JavaScript | Sim | Sim | Não |
| Quantas por classe | Uma | Uma | Várias |

> [!atencao] Só métodos abstratos? Use interface
>
> Se a classe não traz **nenhum** código pronto, ela é um contrato disfarçado. Uma interface diz o mesmo e deixa a filha livre para herdar de outra classe.
