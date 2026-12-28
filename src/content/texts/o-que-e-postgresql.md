> [!definicao]
>
> O **PostgreSQL** (ou Postgres) é um [sistema de banco de dados](/conceitos/sgbds-e-dialetos) relacional, **gratuito** e de código aberto. Ele guarda tabelas, entende SQL e é conhecido por **não perder dados** e por aceitar peças extras.

> [!analogia] A cozinha de restaurante
>
> Pense numa cozinha profissional. Há um **balcão** que recebe pedidos, **cozinheiros** que preparam, uma **despensa** nos fundos e um **caderno** onde tudo é anotado antes de ser feito. Quem senta à mesa só vê o prato. Nesta trilha, você vai entrar pela porta da cozinha.

```animacao
cozinha-do-postgres
```

## O que ele tem de especial

- **Ninguém é dono.** A licença permite usar, vender e modificar. Nenhuma empresa pode “fechar” o projeto.
- **Leva a sério o dado.** Tipos rigorosos, regras rigorosas e um [diário](/conceitos/wal) que sobrevive à queda de energia.
- **Cresce com extensões.** Mapas, vetores para inteligência artificial e séries temporais entram como [peças de encaixe](/conceitos/extensoes-do-postgresql).
- **Vai além da tabela.** Guarda [JSON](/conceitos/jsonb), listas, intervalos e faz busca em textos.

O símbolo é um elefante, porque elefantes, dizem, **não esquecem**.

## As versões

Sai uma versão grande por ano, perto de setembro a novembro, e cada uma recebe correções por **cinco anos**.

| Número | Significa |
| --- | --- |
| **19**.0 | Versão grande: traz novidades, e a troca exige planejamento |
| 18.**7** | Correção: atualize sem medo e sem demora |

Esta trilha usa o **PostgreSQL 19**, lançado em novembro de 2026. Quando algo só existe em versões recentes, o texto avisa.

```sql
SHOW server_version_num;
```

| server_version_num |
| --- |
| 190000 |

## Quando escolher

> [!sim] Bom para
>
> Quase todo sistema: loja, banco, escola, aplicativo. Na dúvida, comece por ele.

> [!nao] Pense duas vezes
>
> Um aplicativo de celular que guarda dados **no próprio aparelho** pede SQLite. Um cache de milissegundos pede [Redis](/tecnologias/redis).

> [!atencao] Muita gente fala postgres
>
> “Postgres” e “PostgreSQL” são a mesma coisa. O nome vem do projeto **Ingres**, da Universidade da Califórnia: *post-Ingres*, o que veio depois.
