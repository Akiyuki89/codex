> [!definicao]
>
> Cobertura **zero** com testes passando quase nunca é falta de teste. O SonarQube só copia um relatório. Ou ele **não recebeu**, ou recebeu e **não reconheceu** os arquivos citados lá dentro.

> [!analogia] A lista de presença
>
> A escola recebeu a lista, e todos estão marcados como ausentes. Os alunos vieram. A lista é que traz os **apelidos**, e a secretaria procura pelos nomes do registro. Ninguém faltou: os nomes **não bateram**.

```animacao
lista-de-presenca-sonar
```

## As três perguntas, nesta ordem

**Ache o ponto em que se perdeu**

```fluxo
O arquivo do relatório existe, na máquina do scanner?
O scanner disse que leu?
Os caminhos de dentro dele existem no projeto?
```

## 1. O arquivo existe?

```bash
ls -l coverage/lcov.info && head -3 coverage/lcov.info
```

No CI, rode isso **no trabalho da análise**. Cada trabalho começa em uma máquina limpa, e o relatório do trabalho anterior não está lá, a menos que você o passe adiante.

## 2. O scanner leu?

```js src/soma.js
export function soma(a, b) {
  return a + b
}
```

Primeiro, um caminho que não existe:

```text caminho errado na propriedade
INFO  Sensor JavaScript/TypeScript Coverage [javascript]
INFO  No LCOV files were found using coverage/lcov.info
WARN  No coverage information will be saved because all LCOV files cannot be found.
INFO  Sensor JavaScript/TypeScript Coverage [javascript] (done) | time=1ms
coverage = 0.0
```

A análise **não falha**. Ela avisa e segue, com zero.

## 3. Os nomes batem?

Um relatório gerado dentro de um contêiner, onde o projeto morava em `/app`:

```text coverage/lcov.info
SF:/app/src/soma.js
DA:1,1
DA:2,5
DA:3,1
end_of_record
```

```text relatório lido, nomes desconhecidos
INFO  Sensor JavaScript/TypeScript Coverage [javascript]
INFO  Analysing [/usr/src/coverage/lcov.info]
WARN  Could not resolve 1 file paths in [/usr/src/coverage/lcov.info]
WARN  First unresolved path: /app/src/soma.js (Run in DEBUG mode to get full list of unresolved paths)
INFO  Sensor JavaScript/TypeScript Coverage [javascript] (done) | time=2ms
coverage = 0.0
```

O conserto é trocar o apelido pelo nome do registro:

```bash
sed -i 's#^SF:/app/#SF:#' coverage/lcov.info
```

```text agora sim
coverage = 100.0
```

## A tabela dos suspeitos

| Sintoma | Causa | Conserto |
| --- | --- | --- |
| Aviso de arquivo não encontrado | Caminho errado, ou relatório de outro trabalho | `artifacts`, ou rode tudo no mesmo trabalho |
| Aviso de caminhos não resolvidos | Gerado em outra pasta ou contêiner | Ajuste com `sed`, ou gere no lugar certo |
| **Nenhum** aviso sobre cobertura | Propriedade escrita errada | Compare letra por letra com a documentação |
| Java zerado, com JaCoCo rodando | Só existe o `.exec`, sem o XML | Ligue o relatório XML |
| C# zerado | Formato Cobertura no lugar do OpenCover | Peça o formato `opencover` |
| Só o código **novo** está zerado | Falta o histórico do Git | `fetch-depth: 0` |

```ramos
O número veio, e está estranho
Muito baixo -> O relatório cobre só os arquivos que os testes abriram: os outros contam como zero
Diferente do que o Jest mostra -> Contas diferentes: o SonarQube junta linhas e condições
Caiu de repente -> Algum relatório deixou de ser gerado
```

> [!atencao] Os nomes não batem
>
> Existe? Foi lido? Os caminhos conferem? Três perguntas, nesta ordem, e a presença aparece.
