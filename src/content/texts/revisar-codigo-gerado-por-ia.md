> [!definicao]
>
> Um assistente de IA escreve em segundos o que levaria horas. Ele não sabe o que o **seu** sistema precisa, e o texto sai com a mesma **segurança** quando está errado. A análise estática ajuda a pegar os erros conhecidos. A leitura continua sendo sua.

> [!analogia] O ajudante muito rápido
>
> Chegou um ajudante que troca vinte peças enquanto os outros trocam uma. Nunca diz "não sei". Às vezes ele monta um freio **lindo, do modelo errado**. O chefe não o manda embora: passa tudo pela **mesma inspeção** e pede que traga **um carro por vez**. Com vinte carros na fila, o inspetor carimba sem olhar.

```animacao
ajudante-rapido-sonar
```

## O que costuma vir errado

| O problema | Quem pega |
| --- | --- |
| Consulta ao banco montada juntando texto | SonarQube |
| Erro engolido por um `catch` vazio | SonarQube |
| Função enorme, repetida em três lugares | SonarQube |
| Biblioteca que **não existe**, ou abandonada | A instalação, e você |
| Regra de negócio inventada | Testes, e você |
| Teste que só repete o que o código faz | Você |

## Um exemplo

O pedido foi "busque as ordens do cliente e trate os erros". A resposta veio assim:

```js src/buscar.js
export async function buscarOrdens(banco, clienteId) {
  try {
    const sql = "SELECT * FROM ordens WHERE cliente = '" + clienteId + "'"
    const linhas = await banco.query(sql)
    return linhas
  } catch (e) {
  }
}
```

Parece pronto, e roda na demonstração. O portão do time:

```text o que o servidor achou
src/buscar.js:6  javascript:S2486  MAINTAINABILITY LOW
    Handle this exception, don't catch it at all, or explain in a comment why it is ignored.
quality gate: ERROR
  new_violations = 1, limite 0
```

Há algo mais grave ali, avisado ou não: juntar `clienteId` ao texto da consulta permite **injeção de SQL**. Dependendo da edição e da biblioteca do banco, a ferramenta avisa ou não. Por isso ela não substitui a leitura.

```js src/buscar.js
export async function buscarOrdens(banco, clienteId) {
  return banco.query('SELECT numero, total FROM ordens WHERE cliente = $1', [clienteId])
}
```

Sem o `catch`: se o banco cair, quem chamou precisa **saber**.

## Um jeito de trabalhar

**Uma tarefa com IA**

```fluxo
Peça uma parte pequena, com um exemplo de entrada e saída
Leia como se fosse de um colega novo
Escreva você o teste da regra de negócio
Passe pelo portão, sem desconto
Se não souber explicar uma linha, ela não entra
```

## O que há de próprio no SonarQube

As edições pagas têm o **AI Code Assurance**: você marca o projeto como tendo código de IA, e ele exige um portão mais rígido, com selo próprio. Na gratuita, dá para chegar perto com um [portão por tipo de projeto](/conceitos/quality-gate-por-tipo-de-projeto).

Há também um **servidor MCP** do SonarQube, que deixa o próprio assistente consultar os problemas do projeto e corrigi-los antes de entregar. É uma peça nova, e muda depressa: confira a documentação da sua versão.

```ramos
O assistente quer "corrigir todas as issues"
São 5, no arquivo de hoje -> Deixe, e leia cada mudança
São 400, no projeto inteiro -> Não: ninguém vai revisar 400 mudanças
Ele propôs marcar tudo como falso positivo -> Não: quem marca é uma pessoa
Ele apagou o teste que falhava -> Volte tudo e leia com calma
```

> [!nao] Mais código não é mais valor
>
> Se a produção triplicou e a revisão não, a fila cresceu em algum lugar. Diminua o tamanho das mudanças antes de aumentar a quantidade.

> [!atencao] Um carro por vez
>
> O ajudante rápido é ótimo, na mesma inspeção de todos. Vinte carros de uma vez, e o carimbo sai sem ninguém olhar.
