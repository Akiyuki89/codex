> [!definicao]
>
> **`extends`** quer dizer "parte de". Em uma **classe**, traz o código e os campos da outra. Em uma **interface**, traz só a **descrição**. Já `implements` não traz nada: é uma promessa.

> [!analogia] Herdar a loja, copiar o regulamento, assinar o contrato
>
> A filha que **herda a loja** do Téo recebe prateleiras, balança e clientes: funciona no primeiro dia. Quem escreve um regulamento "**igual ao da matriz, mais** estas regras" tem só papel. E quem **assina o contrato** se compromete a ter balança, mas precisa comprar a própria.

```animacao
herdar-copiar-assinar-ts
```

## Os três lado a lado

```ts tres.ts
interface ComCodigo {
  codigo: string
}

interface Rastreavel extends ComCodigo {
  rastrear(): string
}

class Volume {
  peso = 4
  estaPesado() {
    return this.peso > 30
  }
}

class Caixa extends Volume implements Rastreavel {
  codigo = 'A1'

  rastrear() {
    return `${this.codigo} na doca`
  }
}

const caixa = new Caixa()
console.log(caixa.estaPesado(), caixa.rastrear())
```

O resultado:

```text saída
false A1 na doca
```

`estaPesado` veio **pronto** de `Volume`. `codigo` e `rastrear` tiveram de ser escritos, porque a interface só pede.

| | Traz código? | Traz formato? | Quantos? |
| --- | --- | --- | --- |
| `class A extends B` | Sim | Sim | Um |
| `interface A extends B, C` | Não | Sim | Vários |
| `class A implements B, C` | Não | Não, só confere | Vários |

A ordem é fixa: `extends` vem **antes** de `implements`.

## Interface não empresta código

```ts troca.ts
interface Rastreavel {
  rastrear(): string
}

class Caixa extends Rastreavel {}
```

O resultado:

```text saída
troca.ts:5:21 - error TS2689: Cannot extend an interface 'Rastreavel'. Did you mean 'implements'?

5 class Caixa extends Rastreavel {}
                      ~~~~~~~~~~
```

A mensagem pergunta se você quis dizer `implements`.

## Estreitar um campo

Uma interface que estende outra pode tornar um campo **mais exato**, nunca mais largo:

```ts estreitar.ts
interface Volume {
  zona: string
}

interface DoNorte extends Volume {
  zona: 'norte'
}

interface Confusa extends DoNorte {
  zona: string
}
```

O resultado:

```text saída
estreitar.ts:9:11 - error TS2430: Interface 'Confusa' incorrectly extends interface 'DoNorte'.
  Types of property 'zona' are incompatible.
    Type 'string' is not assignable to type '"norte"'.

9 interface Confusa extends DoNorte {
            ~~~~~~~
```

`'norte'` é um texto, então `DoNorte` ainda serve onde se pede `Volume`. O contrário quebraria a promessa.

## Interface que parte de uma classe

É permitido e pouco conhecido. A interface copia só o **formato** da classe:

```ts classe.ts
class Volume {
  peso = 4
}

interface VolumeComSelo extends Volume {
  selo: string
}

const volume: VolumeComSelo = { peso: 9, selo: 'frágil' }
console.log(volume.peso)
```

O resultado:

```text saída
9
```

Se a classe tiver um campo `private`, só ela e as filhas conseguem cumprir essa interface. Na prática, prefira descrever o formato em uma interface e deixar a **classe** cumpri-la.

## O terceiro extends

A palavra aparece ainda em mais dois lugares, com outro sentido: o de **limite**. Em `<T extends Caixa>`, ela quer dizer "T precisa caber em Caixa". E em `T extends string ? X : Y`, é uma pergunta: "T cabe em string?". Os dois têm artigos próprios.

```ramos
O que eu quero trazer?
Código pronto de outra classe -> class extends
Só a descrição, para somar campos -> interface extends
Nada, só quero ser conferida -> implements
Limitar um generic -> T extends
```

> [!atencao] Herdar código só para cumprir um formato
>
> Se você usa `extends` porque "precisa dos mesmos campos", uma interface resolve sem amarrar as duas classes.
