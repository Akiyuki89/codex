> [!definicao]
>
> Um **teste automatizado** é um programa que usa o seu programa e **confere o resultado**. A **pirâmide** sugere a proporção: muitos testes pequenos e rápidos embaixo, poucos da aplicação inteira em cima.

> [!analogia] O teste do carro
>
> Na fábrica, **cada parafuso** é conferido: é rápido e barato. Depois, **o motor montado** roda na bancada. No fim, alguém **dirige o carro** na pista. Se o carro não anda e ninguém testou as peças, boa sorte procurando qual delas falhou.

```animacao
parafuso-motor-e-pista-js
```

## Um teste sem ferramenta nenhuma

```js conta.js
import assert from 'node:assert/strict'

const total = (bolas, preco) => bolas * preco

assert.equal(total(2, 8), 16)
assert.equal(total(0, 8), 0)
console.log('tudo certo')
```

```text saída
tudo certo
```

É só isso: **preparar**, **agir**, **conferir**. As ferramentas acrescentam nomes, relatórios e conforto.

## A pirâmide

| Nível | O que usa | Quanto demora | Quantos |
| --- | --- | --- | --- |
| Unidade | Uma função, uma classe | Milésimos | Muitos |
| Integração | Várias partes juntas: rota e banco | Décimos de segundo | Alguns |
| Ponta a ponta (E2E) | Um navegador de verdade | Segundos | Poucos, nos caminhos que dão dinheiro |

Por que não fazer só E2E, se ele testa tudo? Porque é lento, quebra por motivos alheios e, quando falha, não diz **onde**.

## O que vale testar

- **Regras do negócio**: desconto, frete, prazo.
- **Bordas**: zero, vazio, o último, o acento, o negativo.
- **O que já quebrou**: primeiro escreva o teste que reproduz o defeito; depois conserte.
- **O caminho do dinheiro**: cadastrar, comprar, pagar.

O que não vale: testar que a biblioteca funciona, ou que uma propriedade recebeu o valor que você acabou de pôr.

## O ganho que ninguém vê

Com testes, você **muda o código sem medo**. Sem eles, cada melhoria é um risco, e o código vai ficando como está, cada vez pior.

> [!nao] E se eu não tenho nenhum teste hoje?
>
> Não pare tudo para testar tudo. Comece pelo próximo defeito e pela próxima função nova. Em alguns meses, a parte do código que mais muda estará coberta.

> [!atencao] Teste que copia o código
>
> `expect(total(2, 8)).toBe(2 * 8)` repete a conta: se a fórmula estiver errada nos dois, passa. Escreva o **resultado**, calculado por você: `16`.
