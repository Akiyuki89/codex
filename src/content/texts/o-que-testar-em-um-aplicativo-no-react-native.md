> [!definicao]
>
> **Testar** é escrever um programa que usa o seu programa e reclama quando a resposta vem errada. Como não dá para testar tudo, a pergunta útil é outra: **onde um erro machuca mais**, e qual é o teste mais barato que o pega?

> [!analogia] A rede do trapezista
>
> O circo não estende rede no picadeiro inteiro. Ela é cara, demora para armar e atrapalha os palhaços. A rede fica **embaixo do trapézio**, porque é dali que a queda machuca. No chão, onde o palhaço tropeça, basta um tapete. Escolher testes é decidir onde vai rede, onde vai tapete e onde não vai nada.

```animacao
trapezio-rn
```

## Por que no celular pesa mais

Em um site, você conserta e publica em minutos. No aplicativo, a versão com defeito está **dentro do aparelho** das pessoas. A nova passa pela revisão da loja, e cada um atualiza quando quer. Parte do conserto pode ir [pelo ar](/conceitos/atualizacoes-pelo-ar-com-eas-update), mas não tudo. Pegar o erro antes vale mais aqui.

## Os quatro níveis

| Nível | O que faz | Pega | Não pega |
| --- | --- | --- | --- |
| **Verificação** | TypeScript e ESLint leem o código, sem rodar | Nome errado, tipo trocado, importação proibida | Conta errada |
| **Regra** | Chama a função e confere a resposta | Total errado, horário, limite | Botão que não chama a função |
| **Tela** | Desenha o componente em memória e toca nele | Botão, mensagem, estado de erro | Defeito do código nativo |
| **Caminho completo** | Usa o aplicativo instalado, como uma pessoa | Peças que não conversam, permissão, navegação | Casos raros: são muitos |

De cima para baixo, o teste fica mais parecido com a vida real. Fica também mais lento, mais trabalhoso e mais instável. **Instável** é o teste que ora passa, ora falha, sem ninguém mexer no código. Em inglês, *flaky*.

A regra que sai daí: use o nível **mais alto da tabela** que consegue pegar o defeito.

## A lista da Feirinha

Para cada coisa que pode dar errado, pergunte duas vezes: quanto dói, e qual a chance?

| O que pode dar errado | Dói | Chance | Onde testar |
| --- | --- | --- | --- |
| Cobrar o total errado | Muito | Média | Regra |
| Perder a sacola quando a internet cai | Muito | Alta | Regra, com rede de mentira |
| O botão “Fechar” não fazer nada | Muito | Média | Tela |
| O aplicativo não abrir | Muito | Baixa | Caminho completo |
| O texto de erro não aparecer | Médio | Média | Tela |
| A cor do rodapé | Pouco | Baixa | Nenhum |

“O aplicativo não abrir” tem chance baixa e mesmo assim ganha teste. Quando acontece, atinge **todo mundo** de uma vez, e os testes em memória não veem.

## Os caminhos completos: poucos

Escolha as histórias sem as quais o aplicativo não tem motivo para existir:

1. Abrir e ver as barracas do dia.
2. Entrar na conta.
3. Montar a sacola e fechar a encomenda.
4. Consultar a encomenda **sem internet**, na hora de retirar.

Quatro bastam para começar. As variações, como sacola vazia, barraca fechada e valor abaixo do mínimo, ficam na regra, onde cada uma custa poucas linhas.

## Por onde começar em um projeto sem testes

- [ ] Ligue o TypeScript estrito e o ESLint. São os testes que já estão prontos.
- [ ] Escreva **um** caminho completo: abrir o aplicativo.
- [ ] Teste a regra que mexe com dinheiro.
- [ ] A cada defeito relatado, escreva primeiro o teste que falha. Depois conserte.

O último item faz a coleção crescer sozinha, exatamente onde o seu código costuma quebrar.

## O que não testar

- **A biblioteca dos outros.** Que a `FlatList` rola, a equipe do React Native já confere. Teste o que **você** escreveu em volta dela.
- **O estilo, número a número.** Conferir que a margem é 16 só obriga a mudar dois lugares. Aparência tem [teste próprio](/conceitos/testes-visuais-no-react-native).
- **O jeito como foi feito.** Se você troca `useState` por `useReducer` e o teste quebra com a tela igual, ele estava olhando para o lugar errado.

> [!nao] Perseguir 100% de cobertura
>
> **Cobertura** é a porcentagem de linhas que rodaram durante os testes. Ela conta que a linha rodou, não que alguém conferiu o resultado. Use para achar o que ficou **sem nenhum** teste, e não como nota.

> [!atencao] Teste instável ensina a ignorar
>
> Se um teste falha uma vez a cada dez sem motivo, em um mês a equipe clica em “rodar de novo” sem ler. No dia do defeito de verdade, também. Conserte o teste ou tire-o dali. Um teste em que ninguém acredita custa mais que nenhum.
