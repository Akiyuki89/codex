> [!definicao]
>
> A **Web API** é o balcão do SonarQube para programas. Você pede um endereço, com um **token**, e recebe **JSON**. Serve para criar projetos, ler medidas, montar relatórios e automatizar o que seria clique repetido.

> [!analogia] O balcão de peças
>
> No salão, você passeia pelas prateleiras e escolhe com os olhos: é a **tela**. No balcão dos fundos, o mecânico diz o **código da peça** e recebe na hora, sem passear: é a **API**. O estoque é o mesmo. Muda quem está pedindo.

```animacao
balcao-de-pecas-sonar
```

## A primeira chamada

Guarde o endereço e o token em variáveis, e peça o estado do servidor:

```bash
export SONAR=http://localhost:9000
curl -s -u "$SONAR_TOKEN:" "$SONAR/api/system/status" | jq
```

```json saída
{
  "id": "(identificação do servidor)",
  "version": "26.12.0.136340",
  "status": "UP"
}
```

Repare nos **dois pontos** depois do token: eles dizem "a senha está vazia". Sem eles, o `curl` para e pergunta a senha. Outra forma é o cabeçalho `Authorization: Bearer <token>`.

## As mais úteis

| Chamada | Para quê |
| --- | --- |
| `GET api/projects/search` | Listar projetos |
| `GET api/measures/component` | Números de um projeto |
| `GET api/issues/search` | Problemas, com filtros |
| `GET api/qualitygates/project_status` | Passou ou não |
| `GET api/ce/task` | Andamento de uma análise |
| `POST api/projects/create` | Criar projeto |

`GET` só lê. `POST` muda algo, e pede permissão para isso.

## Um exemplo que se usa de verdade

Os três arquivos com mais problemas:

```bash
curl -s -u "$SONAR_TOKEN:" -G "$SONAR/api/measures/component_tree" \
  -d component=oficina -d metricKeys=violations -d qualifiers=FIL \
  -d s=metric -d metricSort=violations -d asc=false -d ps=3 |
  jq -r '.components[] | "\(.measures[0].value)  \(.path)"'
```

```text saída
12  src/arq6.js
6  src/arq3.js
2  src/arq1.js
```

## As páginas

Uma lista longa vem em pedaços. `ps` é o tamanho da página, com máximo de 500, e `p` é o número dela:

```text quantos vieram e quantos existem
{"vieram":4,"paging":{"pageIndex":1,"pageSize":4,"total":20}}
```

A busca de problemas para nos **10.000** primeiros. Para mais do que isso, divida por projeto, pasta ou data.

## Descubra as outras

No rodapé das telas há um link **Web API**, com todas as chamadas **da sua versão**. É mais confiável do que qualquer artigo, inclusive este. Procure lá as que aparecem como `deprecated`: elas vão sair.

```ramos
Não funcionou. O que veio?
401 -> Token errado, vencido, ou faltaram os dois pontos
403 -> O token é válido, mas não tem permissão para aquilo
404 -> Chave do projeto errada, ou você não pode vê-lo
400 -> Faltou um campo: a mensagem do JSON diz qual
```

> [!sim] O token não vai no script
>
> Leia de uma variável de ambiente, ou do cofre do CI. Um token de administrador no Git entrega o servidor inteiro.

> [!atencao] Diga o código da peça
>
> A tela serve para olhar. O balcão serve para pedir sempre a mesma coisa, mil vezes, sem passear.
