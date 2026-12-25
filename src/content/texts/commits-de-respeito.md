> [!definicao]
>
> A mensagem é um bilhete para quem vai ler o histórico, provavelmente **você**, daqui a seis meses. O padrão mais usado é o **Conventional Commits**.

```text
tipo(escopo): mensagem curta
```

```text
feat(login): adiciona autenticação com JWT
```

## Os tipos

| Tipo | Para quê | Exemplo |
| --- | --- | --- |
| `feat` | Novidade | `feat(cadastro): adiciona validação de CPF` |
| `fix` | Correção | `fix(api): corrige erro 500 na busca` |
| `docs` | Documentação | `docs: atualiza instruções de uso` |
| `style` | Formatação, sem mudar a lógica | `style: ajusta a indentação` |
| `refactor` | Reorganizar, sem mudar o comportamento | `refactor(user): extrai a validação` |
| `perf` | Desempenho | `perf(query): usa índice na busca` |
| `test` | Testes | `test(auth): cobre login inválido` |
| `build` | Build e dependências | `build: atualiza o Vite` |
| `ci` | Integração contínua | `ci: adiciona deploy automático` |
| `chore` | Tarefas de apoio | `chore: remove arquivos antigos` |
| `revert` | Desfazer um commit | `revert: desfaz o novo frete` |

Só `feat` e `fix` fazem parte da especificação. Os outros são convenções de uso comum.

## Bom e ruim

> [!nao] `commit final`
>
> Nem `ajustes`, `wip` ou `agora vai`. Não dizem nada a ninguém.

> [!sim] `fix(game): impede pontuação negativa no placar`
>
> Diz o quê e onde. Dá para achar em uma busca.

- **No presente:** “adiciona”, “corrige”, “remove”.
- **Curto:** até cerca de 70 caracteres no título.
- **Escopo:** a parte do sistema, se ajudar.

## Quando o título não basta

```text
fix(frete): usa a tabela nova para a região Norte

A transportadora trocou os preços em dezembro, e a tabela antiga
devolvia zero para CEPs que começam com 69.

Closes #42
```

O código mostra o que mudou. O corpo conta **por quê**.

## Quebrou a compatibilidade

```text
feat(api)!: renomeia preco para valor

BREAKING CHANGE: clientes precisam ler o campo valor.
```

## Ferramentas

- **Commitizen:** faz perguntas e monta a mensagem.
- **commitlint:** recusa o que foge do padrão, em um [hook](/conceitos/git-hooks) ou no CI.
- **release-please:** [calcula a versão](/conceitos/release-automatizada) a partir das mensagens.
