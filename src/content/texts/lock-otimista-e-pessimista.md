> [!definicao]
>
> São dois jeitos de evitar que uma pessoa **apague sem querer** o trabalho da outra. O **pessimista** tranca antes. O **otimista** não tranca: ao salvar, **confere** se alguém mexeu.

> [!analogia] O documento na mesa ou a lousa
>
> Pessimista: você **leva a pasta** para a sua mesa, e ninguém mais escreve nela até você devolver. Otimista: todos copiam a lousa, e na hora de escrever você confere: “ainda está como eu copiei?”. Se mudou, você olha de novo antes de apagar.

```animacao
pasta-ou-lousa
```

## A atualização perdida

Duas pessoas abrem a mesma ficha. Uma muda o telefone e salva. A outra, com a tela antiga, muda o e-mail e salva **a ficha inteira**. O telefone novo sumiu, sem erro nenhum.

## O jeito otimista

```sql
CREATE TABLE fichas (id INTEGER PRIMARY KEY, telefone TEXT, email TEXT, versao INTEGER NOT NULL DEFAULT 1);
INSERT INTO fichas VALUES (1, '1111', 'a@x.com', 1);
```

As duas leram a versão 1. A primeira salva:

```sql
UPDATE fichas SET telefone = '2222', versao = versao + 1
WHERE id = 1 AND versao = 1
RETURNING versao;
```

| versao |
| --- |
| 2 |

A segunda também acha que está na versão 1:

```sql
WITH tentativa AS (
  UPDATE fichas SET email = 'b@x.com', versao = versao + 1
  WHERE id = 1 AND versao = 1
  RETURNING id
)
SELECT count(*) AS linhas_alteradas FROM tentativa;
```

| linhas_alteradas |
| --- |
| 0 |

**Zero** linhas. O programa entende o recado: “esta ficha mudou desde que você a abriu”, e mostra a versão nova.

## Qual escolher

| | Otimista | Pessimista |
| --- | --- | --- |
| Como | Coluna de versão | [FOR UPDATE](/conceitos/select-for-update) |
| Tempo entre ler e salvar | Minutos, com gente pensando | Milissegundos |
| Conflitos | Raros | Frequentes |
| Quem perde | Refaz o trabalho | Espera |
| Exemplo | Editar um cadastro | Baixar estoque no pagamento |

> [!nao] FOR UPDATE com gente no meio
>
> A pessoa abre a tela, a linha é travada, e ela vai buscar um café. Nunca segure uma trava do banco esperando um ser humano.

> [!atencao] Data não é boa versão
>
> Muita gente usa `alterado_em` no lugar do número. Duas gravações no mesmo milissegundo, ou um relógio arredondado no JavaScript, e a conferência falha. Prefira o número.
