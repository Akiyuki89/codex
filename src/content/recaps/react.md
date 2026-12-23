## componentes-e-props
- Um componente é uma função que devolve uma parte da tela. As props são os dados que ela recebe.
- Props são somente leitura: o filho não as altera.
- Em listas que mudam, use um id como `key`, e não o índice.

## estado-no-react
- O estado é a memória do componente. Mudá-lo com a função do `useState` atualiza a tela.
- Troque objetos e arrays por novos, em vez de alterar os existentes.
- O que dá para calcular não precisa ser estado.

## efeitos-no-react
- `useEffect` liga o componente a algo de fora do React, como um temporizador ou uma conexão.
- Desfaça a ligação na função de limpeza.
- Não use efeito para calcular valores nem para responder a um clique.
