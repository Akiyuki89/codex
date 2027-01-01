> [!definicao]
>
> Nem tudo precisa de classe. Se não há **dados que mudam** ao longo do tempo, uma **função** faz o mesmo com menos peças para entender.

> [!analogia] Contratar ou perguntar
>
> Para saber quanto é 15% de 80, você faz a conta. Não **contrata** um contador, não lhe dá uma sala e não diz "agora calcule". Contratar faz sentido quando alguém vai **acompanhar** as suas contas mês a mês, lembrando do que houve antes.

```animacao
contratar-ou-perguntar-js
```

## A função disfarçada

```js disfarce.js
class CalculadoraDeDesconto {
  constructor(valor, porcentagem) {
    this.valor = valor
    this.porcentagem = porcentagem
  }
  calcular() {
    return this.valor * (1 - this.porcentagem / 100)
  }
}
console.log(new CalculadoraDeDesconto(80, 15).calcular())

const comDesconto = (valor, porcentagem) => valor * (1 - porcentagem / 100)
console.log(comDesconto(80, 15))
```

O resultado:

```text saída
68
68
```

O objeto nasceu, respondeu uma vez e foi jogado fora. Os sinais: o nome termina em `-dora`, `Manager` ou `Helper`, há **um** método público, e o uso é sempre `new X(...).fazer()`.

## Precisa lembrar só de uma coisa?

Uma função que devolve outra função guarda o necessário:

```js lembrar.js
const criarDesconto = (porcentagem) => (valor) => valor * (1 - porcentagem / 100)

const blackFriday = criarDesconto(30)
console.log([100, 50].map(blackFriday))
```

O resultado:

```text saída
[ 70, 35 ]
```

## Várias funções do mesmo assunto?

O **arquivo** já é a caixa:

```js
// dinheiro.js
const formato = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export const emReais = (centavos) => formato.format(centavos / 100)
export const somar = (...valores) => valores.reduce((a, b) => a + b, 0)
```

`formato` é privado, porque não foi exportado.

## A escada

```ramos
De que eu preciso?
Entra um valor, sai outro -> Função
Função que lembra de uma configuração -> Função que devolve função
Várias funções do mesmo assunto -> Módulo
Dados que mudam e regras que os protegem -> Classe
```

E quando a classe **é** a melhor escolha: um carrinho, uma conexão, um jogador em um jogo, um editor com desfazer. Todos **vivem** por um tempo e mudam.

> [!atencao] O contrário também acontece
>
> Cinco funções que recebem sempre o mesmo `pedido` como primeiro parâmetro e o alteram estão pedindo para virar métodos. A ferramenta certa depende de haver estado, e não de gosto.
