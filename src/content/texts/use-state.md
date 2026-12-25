## O que é?

> [!definicao]
>
> O **`useState`** dá memória ao componente. Ele devolve um par: o **valor atual** e a **função que o atualiza**.

```tsx
import { useState } from "react";

export function Exemplo() {
  const [cliques, setCliques] = useState(0);

  return (
    <div>
      <p>Você clicou {cliques} vezes</p>
      <button onClick={() => setCliques(cliques + 1)}>Clique aqui</button>
    </div>
  );
}
```

O argumento é o valor inicial. O nome do par é livre, mas a convenção é `[algo, setAlgo]`.

## Atualizando o valor

```tsx Valor direto
setNome("Ana");
```

```tsx A partir do anterior
setCliques((anterior) => anterior + 1);
```

Use a segunda forma sempre que o novo valor **depender do atual**. Ela recebe o valor mais recente, mesmo com várias atualizações seguidas.

> [!atencao] A função set não é uma Promise
>
> Dizem que ela é “assíncrona”, e muita gente tenta usar `await setCliques(1)`. Não funciona. Ela **agenda** a próxima renderização, e a variável atual não muda. Se precisar do valor novo já, guarde-o em uma constante antes.

## Vários estados

Chame quantas vezes precisar. Valores independentes ficam separados. Os que mudam sempre juntos podem ficar em um objeto.

```tsx
const [idade, setIdade] = useState(18);
const [nome, setNome] = useState("");
const [posicao, setPosicao] = useState({ x: 0, y: 0 });

// Troque o objeto inteiro, copiando o que não mudou
setPosicao((atual) => ({ ...atual, x: 10 }));
```

Diferente do `setState` das classes, o `useState` **não mescla** objetos. Sem o `...atual`, o `y` some.

## Valor inicial caro

O valor inicial só é usado na primeira renderização. Mas, se você **chama** uma função ali, ela roda em todas:

> [!nao] Lê o armazenamento a cada renderização
>
> `useState(lerRascunho())`

> [!sim] Lê uma vez só
>
> `useState(() => lerRascunho())`

Em desenvolvimento, com o Strict Mode, essa função roda duas vezes. É normal.

## Se o valor for igual, nada muda

O React compara o valor novo com o atual usando `Object.is`. Se forem iguais, ele não atualiza a tela. É também por isso que alterar um objeto por dentro não funciona: a referência continua a mesma.

## TypeScript

Na maioria das vezes, o tipo é deduzido do valor inicial. Informe quando ele não conta a história toda:

```tsx
const [usuario, setUsuario] = useState<Usuario | null>(null);
const [tags, setTags] = useState<string[]>([]);
```
