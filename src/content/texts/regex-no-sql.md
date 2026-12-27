> [!definicao]
>
> Uma **expressão regular** (*regex*) é um **molde** que descreve o formato de um texto: “dois números entre parênteses, um espaço, cinco números, um hífen e quatro números”.

> [!analogia] O retrato falado
>
> `LIKE` é dizer “alguém de boné”. Regex é o **retrato falado** completo: “boné azul, barba curta, tatuagem com duas letras no braço esquerdo”. Dá mais trabalho descrever, e só o certo passa.

```animacao
retrato-falado
```

## O alfabeto do molde

| Sinal | Significa | Exemplo |
| --- | --- | --- |
| `[0-9]` ou `\d` | Um algarismo | `7` |
| `[a-z]` | Uma letra minúscula | `k` |
| `.` | Qualquer caractere | |
| `*` | Zero ou mais do anterior | `\d*` |
| `+` | Um ou mais do anterior | `\d+` |
| `?` | Pode ter ou não | `-?` |
| `{4}` | Exatamente quatro | `\d{4}` |
| `^` e `$` | Começo e fim do texto | `^\d+$` |
| `(a\|b)` | Um ou outro | |
| `\(` | O próprio parêntese | |

## Montando um molde aos poucos

O telefone da Ana é `(81) 99999-1111`. Vá descrevendo da esquerda para a direita:

1. `\(` — abre parêntese.
2. `\d{2}` — dois algarismos.
3. `\)` — fecha parêntese.
4. um espaço.
5. `\d{5}-\d{4}` — cinco, hífen, quatro.

```sql
SELECT nome, telefone, telefone ~ '^\(\d{2}\) \d{5}-\d{4}$' AS formato_certo
FROM clientes
WHERE telefone IS NOT NULL
ORDER BY id;
```

| nome | telefone | formato_certo |
| --- | --- | --- |
| Ana | (81) 99999-1111 | true |
| Caio | 81 98888-2222 | false |
| Edu | (41) 97777-3333 | true |

O telefone do Caio está sem os parênteses, e o molde o pegou.

## Os operadores do PostgreSQL

| Operador | Faz |
| --- | --- |
| `~` | Combina |
| `~*` | Combina, ignorando maiúsculas |
| `!~` | Não combina |

Pelo padrão, existe `regexp_like(texto, molde)`, que funciona no PostgreSQL, no MySQL, no Oracle e no SQL Server 2025.

## O começo e o fim fazem diferença

```sql
SELECT 'abc123xyz' ~ '\d{3}' AS tem_tres_numeros,
       'abc123xyz' ~ '^\d{3}$' AS e_so_tres_numeros;
```

| tem_tres_numeros | e_so_tres_numeros |
| --- | --- |
| true | false |

Sem `^` e `$`, você pergunta “**tem** isso em algum lugar?”. Com eles, “é **exatamente** isso?”. Para validar, use sempre os dois.

> [!atencao] Não use um canhão
>
> Para “começa com Ca”, o `LIKE 'Ca%'` é mais claro. E regex numa tabela grande lê linha por linha. Filtre primeiro por algo indexado.
