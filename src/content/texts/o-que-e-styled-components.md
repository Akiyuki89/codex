> [!definicao]
>
> **Styled Components** é uma biblioteca para estilizar aplicações React. Você escreve CSS dentro do JavaScript, com **template literals**, e recebe de volta um componente pronto para usar.

> [!analogia] O móvel que já vem pintado
>
> No CSS comum, você compra a cadeira crua, guarda a tinta em outra sala e cola uma etiqueta dizendo qual usar. Aqui, a cadeira **já sai da fábrica pintada**. Quem usa só coloca na sala.

```tsx-vivo
import styled from "styled-components";

const Botao = styled.button`
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  background: #0b7a5b;
  color: white;

  &:hover {
    background: #08634a;
  }
`;

export function Exemplo() {
  return <Botao>Salvar</Botao>;
}
```
```html-oculto
<button class="sc-bdnzsD feEfYA">Salvar</button>
```

```css-oculto
.feEfYA{padding:10px 20px;border:none;border-radius:6px;background:#0b7a5b;color:white;}
.feEfYA:hover{background:#08634a;}
```

O resultado acima foi gerado pela própria biblioteca. `Botao` vira um `<button>` comum, com todas as props e eventos de um.

## O que ela resolve

- **Nomes que colidem:** a classe é gerada, e ninguém precisa inventar `.btn-2-novo`.
- **Estilo que ninguém sabe se pode apagar:** apagou o componente, o estilo foi junto.
- **Estilo que depende de dados:** o CSS lê as props, com JavaScript de verdade.
- **Tema:** cores e medidas chegam a todos os componentes por um só lugar.

## O que ela não faz

- Não isola completamente. Um estilo global em `button` ainda atinge o seu, e propriedades como `color` continuam sendo herdadas.
- Não vem com componentes prontos, como um Bootstrap.
- Não dispensa saber CSS. **É CSS**.

> [!atencao] Ela trabalha no navegador
>
> O CSS é montado enquanto a página roda, e isso tem um custo. Antes de escolher para um projeto novo, veja [Alternativas](/conceitos/alternativas-ao-styled-components).
