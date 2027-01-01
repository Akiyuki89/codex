> [!definicao]
>
> Um **projeto** no SonarQube é a pasta onde ficam os resultados de um programa. Ele nasce **vazio**. Só ganha vida na primeira análise, feita pelo scanner.

> [!analogia] A gaveta do arquivo
>
> Antes de guardar papéis, você abre uma **gaveta** e escreve a etiqueta. A gaveta vazia não diz nada sobre a saúde de ninguém. Mas sem ela, a folha de exame que chega **não tem onde ficar**, ou vai parar na gaveta errada.

```animacao
gaveta-do-arquivo-sonar
```

## Pela tela

**Create Project**

```fluxo
Projects, Create Project, Local project
Nome e chave: oficina
Branch principal: main, ou a que você usa
Código novo: use o padrão do servidor
Locally, e gere um token
Escolha a linguagem e copie o comando
```

A última tela mostra um comando **pronto**, com a chave preenchida.

## Pela API

```bash
curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/projects/create" \
  -d project=oficina -d name="Oficina" -d mainBranch=main | jq -c .project
```

```text saída
{"key":"oficina","name":"Oficina","qualifier":"TRK","visibility":"public"}
```

Ele existe, e não tem resultado nenhum:

```text antes da primeira análise
NONE
```

`NONE` quer dizer "ninguém analisou ainda".

## A primeira análise

```js src/ordem.js
export function total(ordem) {
  return ordem.itens.reduce((soma, item) => soma + item.preco, 0)
}
```

```bash
sonar-scanner -Dsonar.projectKey=oficina -Dsonar.sources=src
```

```text o fim do log do scanner
ANALYSIS SUCCESSFUL, you can find the results at: http://localhost:9000/...
Note that you will be able to access the updated dashboard once the server has processed the submitted analysis report
More about the report processing at http://localhost:9000/...
EXECUTION SUCCESS
```

```text depois
quality gate: OK
ncloc = 3
violations = 0
```

A mensagem do meio avisa: o resultado aparece quando o servidor **terminar** de processar.

## Escolha quanto ele vai procurar

Um servidor novo usa o perfil de regras **enxuto**, o `Sonar way core`. Este curso usa o completo, o `Sonar way comprehensive`. Se um exemplo daqui apontar cinco problemas e o seu servidor mostrar dois, é por isso. Em **Quality Profiles**, abra o completo da sua linguagem e escolha **Set as Default**. A diferença entre eles está em [Quality profiles](/conceitos/quality-profiles).

## A branch principal

Se o repositório usa `master` e você escreveu `main`, a tela fica vazia ou a análise vai para o lugar errado. Dá para renomear depois em **Project Settings**, **Branches**.

```ramos
Criar na tela, no script ou na primeira análise?
É o primeiro, para aprender -> Na tela: ela explica cada passo
São muitos -> Por script, com nomes conferidos
O CI já tem um token com permissão de criar -> Ele cria sozinho, com a chave que receber
```

> [!nao] Um projeto por programa
>
> Site e API são dois. Misturar os dois em um projeto só mistura as notas, e um reprova o outro. Veja [monorepo](/conceitos/monorepo-no-sonarqube).

> [!atencao] Primeiro a gaveta
>
> Etiqueta com nome e chave, e a gaveta vazia. A primeira folha chega com o scanner.
