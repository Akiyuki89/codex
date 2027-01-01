> [!definicao]
>
> **Complexidade cognitiva** mede quanto esforço uma pessoa faz para **entender** uma função. Ela soma pontos a cada quebra na leitura, e cobra **a mais** quando uma decisão está dentro de outra.

> [!analogia] O endereço por telefone
>
> "Segue reto, passa a padaria, a farmácia e o banco." É comprido, e você chega. Agora: "se a rua estiver aberta, vira; **mas se** for sábado, só se não tiver feira; **e se** tiver, volta, **a não ser que**...". É mais curto, e você já se perdeu. Não foi o número de palavras. Foi quantos "se" você segurou **ao mesmo tempo**.

```animacao
endereco-por-telefone-sonar
```

## Como ela soma

| O que aparece | Pontos |
| --- | --- |
| `if`, laço, `catch`, `switch`, `? :` | +1, **mais** 1 por nível de aninhamento |
| `else` e `else if` | +1, sem cobrar o nível |
| Uma sequência de `&&`, ou de `\|\|` | +1 pela sequência inteira |
| A função chamar a si mesma | +1 |
| Linhas em sequência, sem decisão | 0 |

Repare no `switch`: ele vale 1, tenha três ou trinta casos. Na [ciclomática](/conceitos/complexidade-ciclomatica), cada caso conta.

## Conte junto

```js src/antes.js
export function valor(ordem) {
  let total = 0
  if (ordem) {                                // +1
    for (const s of ordem.servicos) {         // +2: está dentro do if
      if (s.aprovado) {                       // +3: está dentro de dois
        if (s.garantia) {                     // +4
          total += 0
        } else {                              // +1
          total += s.preco
        }
      }
    }
  }
  return total
}
```

Somando: 1 + 2 + 3 + 4 + 1 = **11**, em uma função de quinze linhas.

## A mesma regra, sem a escada

```js src/depois.js
export function valor(ordem) {
  if (!ordem) return 0                        // +1

  return ordem.servicos
    .filter((s) => s.aprovado && !s.garantia) // +1 do &&
    .reduce((total, s) => total + s.preco, 0)
}
```

```text o que o servidor mediu
src/antes.js
  cognitive_complexity = 11
  complexity = 5
src/depois.js
  cognitive_complexity = 2
  complexity = 5
```

O resultado é o mesmo para qualquer ordem. O que mudou foi quantas coisas você segura na cabeça.

## Quatro jeitos de baixar

| Jeito | Como |
| --- | --- |
| Sair cedo | `if (!ordem) return 0` no começo, e o resto fica sem `if` em volta |
| Dar nome à condição | `const cobravel = s.aprovado && !s.garantia` |
| Tirar o miolo | O que está dentro do laço vira outra função |
| Trocar decisão por dado | Uma tabela `{ freio: 120, motor: 200 }` no lugar de cinco `if` |

```ramos
A regra apontou uma função com 23. E agora?
Ela não tem teste -> Escreva o teste antes de mexer
Muitos ifs no começo, conferindo a entrada -> Saia cedo
Um laço com muita coisa dentro -> Tire o miolo
Ela funciona e ninguém mexe há três anos -> Deixe quieta
```

> [!nao] O limite 15 é da regra, e dá para mudar
>
> A regra vem ligada nos perfis `extended` e `comprehensive`, e não no `core`. Baixar para 5 não deixa o código três vezes melhor: enche o projeto de funções de duas linhas, e o leitor passa a pular de arquivo em arquivo.

> [!atencao] Quantos "se" ao mesmo tempo
>
> Caminho comprido e reto, você lembra. Caminho curto, cheio de condição dentro de condição, você pede para repetir. A cognitiva conta os pedidos de repetição.
