> [!definicao]
>
> **Migrar** é ter as duas plataformas ligadas por um tempo, mudar o endereço quando a nova está testada e só então desligar a antiga.

> [!analogia] Mudar de casa com as crianças
>
> Primeiro a casa nova tem luz, água e cama feita. Depois vai a família. A chave da antiga você devolve **no fim**, e não na véspera.

```animacao
mudanca-com-a-familia-deploys
```

## O plano

**Troca sem sumir**

```fluxo
Suba o projeto na plataforma nova, com endereço provisório
Copie as variáveis e confira uma por uma
Ensaie a cópia do banco e meça quanto demora
Baixe o TTL do DNS para 300 segundos e espere um dia
Hora marcada: pare as escritas, copie o banco e confira
Mude o DNS e observe os dois logs
Uma semana depois: desligue a antiga
```

## O que combina com o quê

| No Heroku | Square Cloud | VPS com Compose |
| --- | --- | --- |
| `Procfile`, linha `web` | `MAIN` ou `START` | `CMD` do Dockerfile |
| `Procfile`, linha `release` | Rodar a migração antes do commit | Um passo do script |
| Linha `worker` | Outra aplicação | Outro serviço |
| Config vars | `app env set` | `.env` |
| Heroku Postgres | Banco da Square Cloud | Serviço `banco` |
| Scheduler | Agendador dentro do programa | `cron` |
| `heroku logs --tail` | `app logs -f` | `docker compose logs -f` |

## Levar o banco

```bash
heroku maintenance:on
pg_dump --no-owner --no-acl "$BANCO_VELHO" > mudanca.sql
psql "$BANCO_NOVO" -v ON_ERROR_STOP=1 -f mudanca.sql
psql "$BANCO_NOVO" -c "SELECT count(*) FROM recados"
```

`--no-owner` e `--no-acl` deixam de fora os usuários da plataforma antiga, que não existem na nova. Compare a contagem das tabelas dos dois lados **antes** de mudar o DNS.

O `pg_dump` precisa ser da mesma versão do banco velho, ou mais nova.

## Os arquivos enviados

Se estão no disco da plataforma, copie agora. Aproveite e mude para um armazenamento de arquivos: a próxima mudança fica mais curta.

## Volta

Até desligar a antiga, desfazer é mudar o DNS de volta. Um cuidado: o que foi escrito no banco novo não está no velho. Decida antes por **quanto tempo** voltar ainda é aceitável.

> [!sim] Use um domínio seu desde o começo
>
> Quem divulgou `app.herokuapp.com` não consegue levar o endereço junto.

> [!nao] Migrar e trocar de versão no mesmo dia
>
> Deu erro: foi a mudança ou o código novo? Faça uma coisa por vez.

> [!atencao] Procure o endereço antigo no código
>
> `git grep herokuapp`. Também em webhooks de pagamento, login social e no aplicativo do celular.
