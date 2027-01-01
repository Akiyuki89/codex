> [!definicao]
>
> **Sobrescrever** é escrever na classe filha um método com o **mesmo nome** de um da mãe. Nos objetos da filha, vale a versão nova.

> [!analogia] A receita com anotação
>
> No caderno herdado está escrito "asse por 30 minutos". O forno da Bia é mais forte, e ela cola um papel por cima: "**20 minutos**". Quem abre o caderno dela lê 20. O caderno da mãe continua com 30. E às vezes o papel diz: "faça como está embaixo **e** ponha açúcar".

```animacao
papel-por-cima-js
```

## Substituir, ou somar

```js receita.js
class Receita {
  tempo() {
    return 30
  }
  passos() {
    return ['misturar', 'assar']
  }
}

class ReceitaDaBia extends Receita {
  tempo() {
    return 20
  }
  passos() {
    return [...super.passos(), 'polvilhar açúcar']
  }
}

const r = new ReceitaDaBia()
console.log(r.tempo(), r.passos())
console.log(new Receita().tempo())
```

O resultado:

```text saída
20 [ 'misturar', 'assar', 'polvilhar açúcar' ]
30
```

## A mãe chama a versão da filha

Este é o pulo do gato. Um método da mãe que usa outro encontra a versão **do objeto**:

```js gancho.js
class Relatorio {
  imprimir() {
    return `== ${this.titulo()} ==\n${this.corpo()}`
  }
  titulo() {
    return 'Relatório'
  }
  corpo() {
    return '(vazio)'
  }
}

class RelatorioDeVendas extends Relatorio {
  corpo() {
    return 'uva: 12\ncoco: 7'
  }
}

console.log(new RelatorioDeVendas().imprimir())
```

O resultado:

```text saída
== Relatório ==
uva: 12
coco: 7
```

A mãe cuida da **ordem**, e a filha preenche só a parte que muda. Esse desenho tem nome: **Template Method**.

## Cumprir a promessa

Quem recebe um `Receita` espera que `tempo()` devolva um número. Se a filha devolver `'vinte minutos'`, todo código que soma tempos quebra, e só com essa filha.

| A filha pode | A filha não deve |
| --- | --- |
| Responder de outro jeito | Mudar o tipo da resposta |
| Aceitar mais argumentos, opcionais | Exigir algo a mais |
| Fazer mais trabalho | Lançar erro no que a mãe aceitava |

## Sobrecarga não existe

Em outras linguagens há vários métodos com o mesmo nome e parâmetros diferentes. Aqui, o último escrito **apaga** o anterior:

```js sobrecarga.js
class Calc {
  somar(a, b) {
    return a + b
  }
  somar(a, b, c) {
    return a + b + c
  }
}
console.log(new Calc().somar(1, 2))
```

O resultado:

```text saída
NaN
```

O terceiro número faltou, e a conta virou `NaN`. Use parâmetros com valor padrão.

> [!atencao] Errar uma letra cria outro método
>
> `corpo` e `corpos` são nomes diferentes: a versão da mãe continua valendo, sem aviso. O TypeScript tem a palavra `override`, que acusa esse engano.
