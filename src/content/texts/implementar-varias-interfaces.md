> [!definicao]
>
> Uma classe pode assinar **vários contratos**: `class Caixa implements Pesavel, Rastreavel`. Ela precisa cumprir todos. Isso incentiva contratos **pequenos**, cada um sobre um assunto.

> [!analogia] Crachás
>
> No crachá da Lia há dois selos: "**pode pesar**" e "**pode dirigir**". O Davi só tem "pode pesar". Quem precisa de alguém na balança pede o selo da balança e aceita os dois. Se houvesse um crachá único, "faz-tudo", o Davi teria de fingir que dirige para conseguir trabalhar.

```animacao
selos-no-cracha-ts
```

## O contrato faz-tudo

```ts gigante.ts
interface Funcionario {
  pesar(codigo: string): number
  dirigir(destino: string): string
}

class Davi implements Funcionario {
  pesar(codigo: string) {
    return codigo.length
  }

  dirigir(destino: string): string {
    throw new Error('Davi não dirige')
  }
}

const davi: Funcionario = new Davi()

try {
  davi.dirigir('Natal')
} catch (erro) {
  console.log((erro as Error).message)
}
```

O resultado:

```text saída
Davi não dirige
```

O tipo diz que Davi dirige. A verdade só apareceu com o programa rodando. Um método que lança "não sei fazer" é sinal de contrato grande demais.

## Contratos pequenos

```ts pequenos.ts
interface Pesador {
  pesar(codigo: string): number
}

interface Motorista {
  dirigir(destino: string): string
}

class Davi implements Pesador {
  pesar(codigo: string) {
    return codigo.length
  }
}

class Lia implements Pesador, Motorista {
  pesar(codigo: string) {
    return codigo.length * 2
  }

  dirigir(destino: string) {
    return `a caminho de ${destino}`
  }
}

function pesagem(quem: Pesador) {
  return quem.pesar('A1')
}

function viagem(quem: Motorista) {
  return quem.dirigir('Natal')
}

console.log(pesagem(new Davi()), pesagem(new Lia()), viagem(new Lia()))
viagem(new Davi())
```

O resultado:

```text saída
pequenos.ts:34:8 - error TS2741: Property 'dirigir' is missing in type 'Davi' but required in type 'Motorista'.

34 viagem(new Davi())
          ~~~~~~~~~~

  pequenos.ts:6:3 - 'dirigir' is declared here.
    6   dirigir(destino: string): string
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
```

Agora o engano é pego **antes**: Davi não tem o selo de motorista. E a função `pesagem` diz exatamente o que precisa, e só isso.

## Pedir dois selos de uma vez

Quando uma função precisa dos dois, some com `&`:

```ts dois.ts
interface Pesador {
  pesar(codigo: string): number
}

interface Motorista {
  dirigir(destino: string): string
}

function entregaCompleta(quem: Pesador & Motorista) {
  return `${quem.pesar('A1')} kg, ${quem.dirigir('Natal')}`
}

console.log(entregaCompleta({ pesar: () => 4, dirigir: (d) => `indo para ${d}` }))
```

O resultado:

```text saída
4 kg, indo para Natal
```

Repare que nem foi preciso uma classe: um objeto com as duas funções serve. Em testes, isso é ótimo.

## Quando os contratos brigam

```ts briga.ts
interface DaLoja {
  codigo: string
}

interface DoSistema {
  codigo: number
}

class Caixa implements DaLoja, DoSistema {
  codigo = 'A1'
}
```

O resultado:

```text saída
briga.ts:10:3 - error TS2416: Property 'codigo' in type 'Caixa' is not assignable to the same property in base type 'DoSistema'.
  Type 'string' is not assignable to type 'number'.

10   codigo = 'A1'
     ~~~~~~
```

Não há valor que seja texto e número. Ou se muda o nome em um dos contratos, ou a classe guarda os dois campos e oferece um **conversor** para cada lado.

| Sinal | O que sugere |
| --- | --- |
| Métodos que lançam "não implementado" | Divida a interface |
| Uma função usa um método de dez | Peça um contrato menor |
| Dez interfaces de um método, sempre juntas | Junte: dividiu demais |

> [!atencao] Não crie a interface antes da necessidade
>
> Uma classe, um uso, uma interface com o mesmo formato: são três arquivos para uma ideia. Crie o contrato quando houver a **segunda** implementação ou um teste que precise dela.
