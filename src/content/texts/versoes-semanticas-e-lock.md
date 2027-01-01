> [!definicao]
>
> Uma versão como **2.4.1** tem três números: **maior**, **menor** e **correção**. Cada um promete uma coisa. O arquivo **`package-lock.json`** anota exatamente qual versão foi instalada, para todo mundo ter a mesma.

> [!analogia] A receita e a nota fiscal
>
> A receita diz "leite, **de preferência fresco**". Em cada mercado você traz um leite diferente, e o sorvete sai um pouco diferente. A **nota fiscal** diz marca, lote e data. Quem comprar pela nota leva **o mesmo leite**. O `package.json` é a receita; o lock é a nota fiscal.

```animacao
receita-e-nota-fiscal-js
```

## Os três números

| Mudou | Promessa | Exemplo |
| --- | --- | --- |
| **2**.4.1 → **3**.0.0 | Algo que funcionava **mudou** | Uma função foi removida |
| 2.**4**.1 → 2.**5**.0 | Novidade, sem quebrar | Uma opção nova |
| 2.4.**1** → 2.4.**2** | Conserto | Um defeito corrigido |

É uma promessa feita por pessoas, e pessoas se enganam. Uma correção também pode quebrar o seu programa.

## Os sinais na lista

O npm usa um pacote chamado `semver` para decidir. Dá para perguntar a ele:

```js faixas.mjs
import semver from 'semver'

const versoes = ['2.4.0', '2.4.9', '2.9.0', '3.0.0']
for (const faixa of ['^2.4.1', '~2.4.1', '2.4.9', '>=2.4.1']) {
  console.log(faixa.padEnd(8), versoes.filter((v) => semver.satisfies(v, faixa)))
}
```

```text saída
^2.4.1   [ '2.4.9', '2.9.0' ]
~2.4.1   [ '2.4.9' ]
2.4.9    [ '2.4.9' ]
>=2.4.1  [ '2.4.9', '2.9.0', '3.0.0' ]
```

| Escrita | Leia |
| --- | --- |
| `^2.4.1` | Novidades e consertos, sem passar da 3 |
| `~2.4.1` | Só consertos, dentro da 2.4 |
| `2.4.9` | Esta, e só esta |

Há uma exceção: enquanto o primeiro número é **zero**, a biblioteca ainda está em formação, e o circunflexo fica mais cuidadoso:

```js zero.mjs
import semver from 'semver'

console.log(semver.satisfies('0.5.0', '^0.4.1'))
console.log(semver.satisfies('0.4.8', '^0.4.1'))
```

O resultado:

```text saída
false
true
```

## "Na minha máquina funciona"

Com `^2.4.1` na lista, você instalou em janeiro e recebeu a 2.4.1. A Ana instalou em março e recebeu a 2.9.0. Mesma lista, programas diferentes. O lock acaba com isso, desde que **vá para o Git**.

| | `npm install` | `npm ci` |
| --- | --- | --- |
| Segue | O lock, e o atualiza se a lista mudou | O lock, **exatamente** |
| Lista e lock discordam | Ajusta | **Para com erro** |
| `node_modules` | Aproveita | Apaga e refaz |
| Use | Ao desenvolver | No servidor e nos testes automáticos |

## Atualizar com calma

1. `npm outdated` mostra o que envelheceu.
2. `npm update` sobe dentro do que a lista permite.
3. Para trocar o primeiro número, leia as notas da versão e mude **uma biblioteca por vez**.
4. Rode os testes e guarde o lock novo no mesmo commit.

> [!atencao] Não edite o lock à mão
>
> Ele é escrito pelo npm. Se der conflito no Git, fique com a versão de um dos lados e rode `npm install`: ele conserta o resto. Apagar o lock para "resolver" troca **todas** as versões de uma vez.
