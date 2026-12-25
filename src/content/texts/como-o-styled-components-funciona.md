> [!analogia] A costureira da loja
>
> Você descreve a roupa e dá as medidas (as props). Ela vê se já existe uma peça igual no cabide. Se existe, entrega aquela. Se não, costura uma nova e põe um número na etiqueta.

```animacao
styled-da-prop-a-classe
```

## Do código à tela

```fluxo
Lê o CSS e as props
Resolve as interpolações
Calcula o nome da classe
A classe já existe?
Coloca a regra na página
```

No HTML, aparecem duas classes:

```html
<button class="sc-a1b2 kXyZ9">Salvar</button>
```

- **A primeira** (`sc-...`) identifica o **componente** e não tem estilo. Serve para [usá-lo como seletor](/conceitos/componente-como-seletor).
- **A segunda** identifica o **CSS resultante**. É ela que tem as regras.

## As crases são uma função

```js
styled.button`color: red;`

// é quase o mesmo que
styled.button(["color: red;"])
```

O nome é *tagged template literal*, um recurso do próprio JavaScript. A função recebe os pedaços de texto e o que estava dentro de cada `${ }`.

> [!dominio] Por que isso importa
>
> Se uma prop muda 200 vezes com 200 valores diferentes, nascem 200 classes. A costureira não joga roupa fora. É a origem de quase todo problema de [desempenho](/conceitos/desempenho-do-styled-components).
