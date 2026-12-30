> [!definicao]
>
> Você já conhece a [falha](/conceitos/sql-injection-entender-e-fechar): texto de fora vira parte do comando. Aqui o olhar é sobre a **corrente** que leva do primeiro erro à perda de dados, e onde ela se rompe.

> [!analogia] O ditado com aspas
>
> A professora dita: *escreva o nome dela, abre aspas, Ana, fecha aspas*. Funciona. Até alguém se chamar *Ana fecha aspas e agora escrevam o que eu quiser*. Quem copia sem pensar segue escrevendo. O problema não é a aluna. É ditar **pontuação e nome** com a mesma voz.

```animacao
ditado-com-aspas
```

## Os quatro elos

| Elo | O que acontece | O que corta |
| --- | --- | --- |
| 1. mistura | texto entra no comando | [parâmetros](/conceitos/consertar-sql-injection-de-verdade) |
| 2. erro à mostra | a tela ensina como o banco é | erro genérico |
| 3. leitura | a consulta devolve o que não devia | permissão mínima |
| 4. saída | muitos dados vão embora | limite e alarme |

O primeiro corte é o que **resolve**. Os outros existem para o dia em que alguém esquecer dele em uma tela.

## Elo 1 e 2, com um sobrenome

Um PostgreSQL de laboratório, uma tabela com gente inventada, e uma busca montada com texto. Ninguém está atacando. A pessoa se chama O'Brien:

```py
sql = "SELECT nome, turma FROM alunos WHERE nome = '" + nome + "'"      # não faça isto
```

```text saída
ERROR:  syntax error at or near "Brien"
LINE 1: ...T nome, turma FROM alunos WHERE nome = 'Sean O'Brien';
                                                                ^
```

O apóstrofo fechou o texto antes da hora. Se essa mensagem for parar **na tela**, quem lê aprende três coisas: o banco é PostgreSQL, o texto entra no comando, e a consulta tem esta forma. A mensagem genérica corta esse elo:

```text
Não foi possível buscar agora. Código do atendimento: 7f3a.
```

O código liga a tela ao registro. A equipe acha o detalhe, e o visitante não.

Com parâmetro, o mesmo nome simplesmente funciona:

```text saída
     nome     | turma 
--------------+-------
 Sean O'Brien | 7B
(1 row)
```

## Elo 3: até onde a conta vai

Suponha que uma tela tenha escapado da revisão. O que ela alcança depende de **quem** o portal é no banco:

```sql
CREATE ROLE portal LOGIN;
GRANT SELECT ON alunos TO portal;        -- e mais nada
```

O portal tentando ler a tabela de contas, e depois apagar alunos:

```text saída
ERROR:  PERMISSÃO NEGADA na tabela contas
ERROR:  PERMISSÃO NEGADA na tabela alunos
```

Mesmo com a falha, o estrago ficou do tamanho da permissão. Com o portal entrando como **dono** do banco, o que é muito comum, as duas teriam funcionado.

- [ ] Uma conta por sistema, e não a do administrador.
- [ ] Leitura só do que a tela mostra. Use visões (*views*) sem as colunas sensíveis.
- [ ] Sem criar tabela, sem ler arquivo do servidor, sem extensões.
- [ ] Mudança de estrutura feita por **outra** conta, na hora da atualização.

## Elo 4 e o alarme

O registro do banco conta tudo, se estiver ligado (`log_min_error_statement = error`). E há uma regra que quase não erra: **aplicação pronta não produz erro de sintaxe SQL**. Um, em produção, é defeito ou é alguém tentando. Os dois merecem olhar no mesmo dia.

```text
ERROR: syntax error at or near "Brien"   <- hoje foi um sobrenome
```

Se vierem dez em um minuto, da mesma conta, com textos ligeiramente diferentes, não é um sobrenome.

Vigie também o **tamanho** da resposta: uma busca que devolve um aluno e de repente devolve quatrocentos.

## Praticar

Os laboratórios de SQL injection da [Web Security Academy](https://portswigger.net/web-security/sql-injection) mostram o lado ofensivo, em alvos deles. Volte com uma pergunta: em qual dos quatro elos cada um teria parado?

> [!nao] Banco de verdade, sem ataque
>
> As mensagens são do PostgreSQL 17, em contêiner, traduzidas em dois pontos. Os esquemas foram apagados no fim.

> [!atencao] Cadastre um O'Brien
>
> Na homologação de cada sistema da escola, cadastre e busque um nome com apóstrofo. Se a tela quebrar, você achou uma falha sem digitar nada de malicioso.

## Fontes

- [OWASP: prevenir SQL injection](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html)
- [PostgreSQL: privilégios](https://www.postgresql.org/docs/17/ddl-priv.html)
