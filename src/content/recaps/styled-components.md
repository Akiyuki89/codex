## componentes-estilizados
- `styled.button` cria um componente React que já carrega os próprios estilos.
- Declare-o fora dos outros componentes, ou ele é recriado a cada renderização.
- A biblioteca está em manutenção desde 2025. Pese isso em um projeto novo.

## temas-no-styled-components
- O `ThemeProvider` entrega um objeto com cores e medidas a todos os componentes, na prop `theme`.
- Dê nomes de função às chaves, como `primaria`, e não de cor.
- Só funciona em Client Components. Variáveis do CSS trocam o tema sem renderizar de novo.
