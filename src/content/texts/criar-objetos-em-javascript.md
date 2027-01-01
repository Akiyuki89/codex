> [!definicao]
>
> Há quatro caminhos para criar um objeto: escrever entre **chaves**, chamar uma **função fábrica**, usar uma **classe** com `new` ou usar **`Object.create`**.

> [!analogia] Do bolo caseiro à fábrica
>
> Para **um** aniversário, você faz o bolo na mão (literal). Para vender dez por semana, escreve a receita e segue sempre igual (função fábrica). Para mil, manda fazer uma **forma de metal** (classe). Ninguém compra a forma de metal para um bolo só.

```animacao
bolo-caseiro-ou-fabrica-js
```

## 1. Literal

```js literal.js
const leo = {
  nome: 'Léo',
  pontos: 0,
  ganhar(n) {
    this.pontos += n
  },
}

leo.ganhar(10)
console.log(leo.pontos)
```

O resultado:

```text saída
10
```

## 2. Função fábrica

Uma função comum que **devolve** um objeto:

```js fabrica.js
function criarCliente(nome) {
  let pontos = 0

  return {
    nome,
    ganhar(n) {
      pontos += n
    },
    verPontos: () => pontos,
  }
}

const leo = criarCliente('Léo')
const ana = criarCliente('Ana')
leo.ganhar(10)

console.log(leo.verPontos(), ana.verPontos())
```

O resultado:

```text saída
10 0
```

Sem `new`, sem `this`, e `pontos` fica protegido.

## 3. Classe

```js classe.js
class Cliente {
  pontos = 0
  constructor(nome) {
    this.nome = nome
  }
  ganhar(n) {
    this.pontos += n
  }
}

const a = new Cliente('Léo')
const b = new Cliente('Ana')
console.log(a.ganhar === b.ganhar)
```

O resultado:

```text saída
true
```

O `true` mostra a diferença: todos os clientes **dividem** o mesmo método. Na fábrica, cada objeto carrega a sua cópia. Com dez objetos, tanto faz. Com cem mil, pesa.

## 4. Object.create

Cria um objeto novo dizendo **em quem ele se apoia**:

```js create.js
const base = {
  saudar() {
    return `Oi, ${this.nome}`
  },
}

const leo = Object.create(base)
leo.nome = 'Léo'

console.log(leo.saudar())
console.log(Object.keys(leo))

const limpo = Object.create(null)
console.log('toString' in limpo, 'toString' in {})
```

O resultado:

```text saída
Oi, Léo
[ 'nome' ]
false true
```

`saudar` não está em `leo`: foi encontrado no apoio dele. Com `null`, nasce um objeto sem apoio nenhum, útil como tabela de palavras.

## Qual escolher

| Situação | Escolha |
| --- | --- |
| Um só, ou dados para enviar | Literal |
| Alguns, com estado protegido | Função fábrica |
| Muitos, com métodos | Classe |
| Controlar de quem herda | `Object.create` |

> [!atencao] new Object() não traz vantagem
>
> `new Object()` faz o mesmo que `{}`, com mais letras. E cuidado com a seta: `() => { nome: 'Léo' }` **não** devolve um objeto. Ponha parênteses: `() => ({ nome: 'Léo' })`.
