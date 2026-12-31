> [!definicao]
>
> A **release phase** é um comando que o Heroku roda sozinho antes de trocar a versão. O uso mais comum é atualizar as tabelas do banco.

> [!analogia] Trocar o cenário da peça
>
> Antes de abrir a cortina, a equipe monta o **cenário novo**. Se uma parede não encaixa, a cortina não abre, e a peça antiga continua no outro palco.

```animacao
cenario-da-peca-heroku
```

## Ligar

```text Procfile
release: node migrar.js
web: node index.js
```

O próximo push já roda a migração:

**O que acontece no push**

```fluxo
O build termina
Um dyno temporário roda node migrar.js
Deu certo: os dynos novos ligam
Falhou: a versão antiga fica, e o push avisa
```

## A migração do Recados

```sql
CREATE TABLE IF NOT EXISTS recados (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  texto text NOT NULL
);
```

O `IF NOT EXISTS` permite rodar cem vezes com o mesmo resultado. Rodei duas seguidas no laboratório: "Tabela pronta." nas duas.

## Quando ela roda

- Depois de cada build que deu certo.
- Ao mudar uma config var sua.
- Ao promover em um pipeline.
- Ao voltar uma versão.
- Ao criar um add-on.

## Falhou

```bash
heroku releases
heroku releases:output
heroku releases:retry
```

O segundo comando mostra o que a tarefa imprimiu. O terceiro tenta de novo, sem novo deploy.

## Mudar uma coluna sem derrubar ninguém

Durante a troca, código velho e tabela nova convivem. Faça em dois deploys:

| Deploy | Banco | Código |
| --- | --- | --- |
| 1 | Cria a coluna nova | Escreve nas duas, lê a velha |
| 2 | Apaga a velha | Usa só a nova |

> [!sim] Faça a migração sair com erro de verdade
>
> Se `migrar.js` engole o erro e termina normalmente, o Heroku entende que deu certo.

> [!nao] `web: node migrar.js && node index.js`
>
> Cada dyno roda a migração ao ligar, todos ao mesmo tempo, inclusive no reinício da madrugada.

> [!atencao] Mexer em arquivo não adianta
>
> O dyno temporário some no fim. Gerar um arquivo na release não o deixa disponível para o `web`: isso é trabalho do build.
