> [!definicao]
>
> **Herança** é criar um tipo **a partir de outro**. O novo já nasce sabendo tudo o que o primeiro sabe, e você só escreve a diferença.

> [!analogia] A receita da família
>
> A avó tem a receita do bolo básico. A Bia copia e acrescenta: "**igual ao da vovó**, mais cobertura de uva". Ela não reescreve farinha e ovos. Se a avó melhorar a massa, o bolo da Bia melhora junto. E, se a avó **estragar** a massa, estraga também. É o preço da herança.

```animacao
receita-da-familia-js
```

## Um exemplo

```js bolo.js
class Produto {
  constructor(nome, preco) {
    this.nome = nome
    this.preco = preco
  }

  etiqueta() {
    return `${this.nome}: R$ ${this.preco}`
  }
}

class Picole extends Produto {
  constructor(nome, preco, palito) {
    super(nome, preco)
    this.palito = palito
  }
}

const p = new Picole('uva', 5, 'bambu')
console.log(p.etiqueta())
console.log(p.palito, p instanceof Produto)
```

O resultado:

```text saída
uva: R$ 5
bambu true
```

`extends` diz de quem herdar. `super(...)` chama a montagem da mãe antes de acrescentar o que é da filha. `Picole` não tem `etiqueta` escrita, e mesmo assim sabe fazê-la.

## O teste do "é um"

Leia a frase em voz alta e veja se ela é verdade **sempre**:

| Frase | Herança? |
| --- | --- |
| Um picolé **é um** produto | Sim |
| Um gerente **é um** funcionário | Talvez: e quando ele deixa de ser gerente? |
| Um carro **é um** motor | Não: ele **tem** um motor |
| Um quadrado **é um** retângulo | Armadilha: mudar só a largura estraga o quadrado |

## Onde a herança dói

```js doi.js
class Ave {
  voar() {
    return 'batendo asas'
  }
}
class Pinguim extends Ave {}

console.log(new Pinguim().voar())
```

O resultado:

```text saída
batendo asas
```

O pinguim herdou algo que **não faz**. A filha recebe o pacote inteiro, sem escolher. Consertar exige mexer na mãe, e a mãe tem outras filhas.

| Herança | Composição |
| --- | --- |
| "É um" | "Tem um" |
| Recebe tudo | Recebe só o que pediu |
| Uma mãe só | Quantas peças quiser |
| Decidida ao escrever | Pode mudar com o programa rodando |

> [!atencao] Herdar para não repetir código é mau motivo
>
> Se dois tipos têm três linhas iguais e nada mais em comum, crie uma **função** e chame dos dois. Herança liga os tipos para sempre; a função não liga nada.
