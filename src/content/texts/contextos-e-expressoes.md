> [!definicao]
>
> Uma **expressão** é o que fica entre `${{ }}`. Um **contexto** é a fonte de onde ela tira o dado, como `github` ou `secrets`.

> [!analogia] A mala direta
>
> Você escreve *“Olá, ${{ nome }}”*. Antes de imprimir, o sistema troca pelo nome certo. Quando a carta chega ao leitor, **não há mais chaves**, só o texto final.

```animacao
mala-direta
```

## Os contextos

| Contexto | Traz |
| --- | --- |
| `github` | Evento, branch, autor, repositório |
| `env` | Variáveis do próprio workflow |
| `vars` | Configurações salvas no GitHub |
| `secrets` | Segredos |
| `inputs` | Campos do formulário ou da chamada |
| `steps` | Saídas de passos anteriores |
| `needs` | Saídas e resultado de outros jobs |
| `matrix` | A combinação atual |
| `runner` | Dados da máquina |

```yaml
- run: echo "Branch ${{ github.ref_name }}, máquina ${{ runner.os }}"
```

## Funções úteis

| Função | Exemplo |
| --- | --- |
| `contains` | `contains(github.event.pull_request.labels.*.name, 'urgente')` |
| `startsWith` | `startsWith(github.ref, 'refs/tags/v')` |
| `hashFiles` | `hashFiles('**/package-lock.json')` |
| `fromJSON` | Transforma texto em lista ou número |
| `toJSON` | Mostra um contexto inteiro |
| `format` | `format('v{0}.{1}', 1, 4)` |

Valor padrão com `||`:

```yaml
env:
  AMBIENTE: ${{ inputs.ambiente || 'homologacao' }}
```

## Resultados que surpreendem

Todos conferidos em uma execução:

| Expressão | Resultado | Por quê |
| --- | --- | --- |
| `'ABC' == 'abc'` | verdadeiro | Texto ignora maiúsculas |
| `'1' == 1` | verdadeiro | Tipos diferentes viram número |
| `0 == ''` | verdadeiro | Texto vazio vira zero |
| `if: ${{ 'false' }}` | **roda** | Texto não vazio é verdadeiro |

> [!atencao] Uma entrada boolean e o texto 'false'
>
> Em `inputs`, um campo `boolean` chega como booleano de verdade. Em `github.event.inputs`, chega como **texto**, e `'false'` conta como verdadeiro. Use sempre `inputs`.
