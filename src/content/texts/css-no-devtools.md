Abra com **F12**, ou clique com o botão direito no elemento e escolha **Inspecionar**. Os nomes abaixo são do Chrome. Nos outros navegadores, é parecido.

## Por que o meu estilo não funcionou?

| O que você vê | O que significa |
| --- | --- |
| A regra não aparece | O seletor não pega esse elemento, ou o arquivo não carregou |
| A regra está riscada | Outra venceu, ou uma mais nova a substituiu |
| Riscada, com aviso | O nome ou o valor está errado |
| Apagada, com um “i” | Válida, mas sem efeito aqui, como `gap` fora de Flexbox ou Grid |
| Aparece normal | O estilo vale: o problema é outro |

As regras vêm **de cima para baixo**, da que vence para a que perde. O que está em “Herdado de” veio de um ancestral.

## O que cada lugar resolve

- **Estilos:** mude valores e veja na hora. As setas do teclado aumentam e diminuem números.
- **Calculado:** o valor final de cada propriedade e a caixa com as medidas.
- **`:hov`:** força `:hover`, `:focus` e outros estados, para inspecionar com calma.
- **`.cls`:** liga e desliga classes.
- **`grid` e `flex`:** etiquetas ao lado do elemento. Um clique desenha as linhas sobre a página.
- **Modo dispositivo:** testa larguras de celular.
- **Animações:** repete e desacelera transições.

## Achar o que causa a rolagem lateral

```css
* { outline: 1px solid red; }
```

O contorno não ocupa espaço, então não muda o layout. Procure a caixa que passa da borda da página.

> [!atencao] Nada fica salvo
>
> As mudanças somem ao recarregar. Copie o que funcionou para o seu arquivo.

## Um roteiro

```fluxo
A regra aparece no painel?
Está riscada? Veja quem venceu
O valor é válido?
O display do pai é o esperado?
Algum ancestral corta ou prende?
```
