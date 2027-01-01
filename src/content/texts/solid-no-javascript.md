> [!definicao]
>
> **SOLID** são cinco conselhos para que um programa aceite mudanças sem desmoronar. Nasceram em linguagens com classes e interfaces. Em JavaScript valem também para **funções** e **módulos**, e costumam pedir menos código.

> [!analogia] A cozinha que aguenta reforma
>
> Tomadas padronizadas, gavetas separadas, um cano para cada coisa. Trocar o fogão não exige quebrar a parede. SOLID é o projeto elétrico e hidráulico: ninguém elogia, e só faz falta no dia da reforma.

```animacao
cozinha-que-aguenta-js
```

## S: um assunto

A conta do pedido não sabe de HTML nem de banco. Cada peça tem um motivo para mudar.

## O: aberto para crescer, fechado para remendo

```js aberto.js
const descontos = {
  nenhum: (v) => v,
  estudante: (v) => v * 0.9,
}

const aplicar = (tipo, valor) => (descontos[tipo] ?? descontos.nenhum)(valor)

descontos.aniversario = (v) => v * 0.5

console.log(aplicar('estudante', 100), aplicar('aniversario', 100), aplicar('x', 100))
```

O resultado:

```text saída
90 50 100
```

O desconto novo entrou **sem tocar** em `aplicar`.

## L: a filha serve no lugar da mãe

```js liskov.js
class Retangulo {
  constructor(l, a) {
    this.l = l
    this.a = a
  }
  largura(v) {
    this.l = v
  }
  area() {
    return this.l * this.a
  }
}
class Quadrado extends Retangulo {
  largura(v) {
    this.l = v
    this.a = v
  }
}

const dobrarLargura = (r) => {
  const antes = r.area()
  r.largura(r.l * 2)
  return r.area() / antes
}

console.log(dobrarLargura(new Retangulo(2, 2)), dobrarLargura(new Quadrado(2, 2)))
```

O resultado:

```text saída
2 4
```

Quem dobra só a largura espera **o dobro** da área. Com o quadrado, veio o quádruplo. Ele não serve no lugar da mãe, por mais que a matemática diga que é um retângulo.

## I: peça só o que usa

```js
// pede o usuário inteiro
const saudar = (usuario) => `Oi, ${usuario.nome}`

// pede o que precisa
const saudar = ({ nome }) => `Oi, ${nome}`
```

A segunda serve para um cliente, um funcionário ou um teste com `{ nome: 'Léo' }`.

## D: dependa do combinado

```js
// amarrado a um produto
import { enviarPeloProvedorX } from 'provedor-x'

// amarrado a um combinado: "algo que recebe texto e envia"
const criarAvisos = ({ enviar }) => ({ avisar: (t) => enviar(`[loja] ${t}`) })
```

## O resumo que cabe no bolso

| Letra | Pergunta a fazer |
| --- | --- |
| S | Quantas pessoas pediriam mudança aqui? |
| O | Para acrescentar um caso, preciso editar quantos lugares? |
| L | A filha surpreende quem esperava a mãe? |
| I | Estou pedindo mais do que uso? |
| D | Dá para testar sem rede e sem banco? |

> [!atencao] São conselhos, e não leis
>
> Aplicar os cinco em um script de cinquenta linhas produz dez arquivos e nenhum ganho. Use a pergunta quando a mudança **doer**, e não antes.
