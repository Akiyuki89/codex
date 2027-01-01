> [!definicao]
>
> Uma **interface** é um contrato sobre o formato de um objeto: quais campos tem, de que tipo, quais funções oferece. Quem tiver aquele formato serve.

> [!analogia] A tomada
>
> A parede do galpão tem uma **tomada**. Ela não sabe o que será ligado: esteira, ventilador, cafeteira. Só exige dois pinos no formato certo. Quem tem o pino encaixa, e pronto. A interface é o desenho da tomada.

```animacao
tomada-e-pino-ts
```

## Um contrato

```ts volume.ts
interface Volume {
  codigo: string
  peso: number
  fragil?: boolean
  descrever(): string
}

const caixa: Volume = {
  codigo: 'A1',
  peso: 4,
  descrever() {
    return `${this.codigo} com ${this.peso} kg`
  },
}

console.log(caixa.descrever())
```

O resultado:

```text saída
A1 com 4 kg
```

Não há `=` depois do nome, e os campos podem ficar um por linha, sem vírgula.

## Serve quem tem o formato

O objeto não precisa dizer que segue o contrato:

```ts formato.ts
interface ComPeso {
  peso: number
}

function somarPesos(volumes: ComPeso[]) {
  return volumes.reduce((soma, volume) => soma + volume.peso, 0)
}

const caixa = { codigo: 'A1', peso: 4 }
const palete = { lugares: 6, peso: 120 }

console.log(somarPesos([caixa, palete]))
```

O resultado:

```text saída
124
```

Caixa e palete nunca ouviram falar de `ComPeso`. Os dois têm `peso`, e isso é suficiente. É a **tipagem estrutural**.

## Crescer com extends

Uma interface pode partir de outra e acrescentar:

```ts cresce.ts
interface Volume {
  codigo: string
  peso: number
}

interface Refrigerado extends Volume {
  temperatura: number
}

const sorvete: Refrigerado = { codigo: 'S3', peso: 2 }
```

O resultado:

```text saída
cresce.ts:10:7 - error TS2741: Property 'temperatura' is missing in type '{ codigo: string; peso: number; }' but required in type 'Refrigerado'.

10 const sorvete: Refrigerado = { codigo: 'S3', peso: 2 }
         ~~~~~~~

  cresce.ts:7:3 - 'temperatura' is declared here.
    7   temperatura: number
        ~~~~~~~~~~~
```

O `Refrigerado` exige os campos do `Volume` e mais a temperatura. Dá para partir de várias: `interface X extends A, B`.

## O contrato de uma classe

Uma classe pode **prometer** cumprir uma interface, com `implements`:

```ts promete.ts
interface Transportadora {
  enviar(codigo: string): string
}

class Moto implements Transportadora {
  enviar(codigo: string) {
    return `${codigo} saiu de moto`
  }
}

const transporte: Transportadora = new Moto()
console.log(transporte.enviar('A1'))
```

O resultado:

```text saída
A1 saiu de moto
```

Quem usa `transporte` só conhece o contrato. Trocar a moto por um caminhão não mexe no resto.

## Depois de compilar, sumiu

| | `interface` | `class` |
| --- | --- | --- |
| Descreve formato | Sim | Sim |
| Tem código que roda | Não | Sim |
| Existe no JavaScript | Não | Sim |
| Funciona com `instanceof` | Não | Sim |

> [!atencao] Interface não preenche nada
>
> `const caixa = {} as Volume` faz o conferente acreditar que os campos existem, mas `caixa.peso` é `undefined`. A interface **descreve** o objeto. Quem o preenche é você.
