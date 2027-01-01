> [!definicao]
>
> O SonarQube guarda **tudo o que não dá para refazer** no PostgreSQL: projetos, histórico, usuários, regras e portões. O **backup** dele é uma cópia desse banco, feita com a ferramenta do próprio PostgreSQL.

> [!analogia] O caderno e a lousa
>
> A oficina tem um **caderno** com a história de cada carro e uma **lousa** com a lista do dia. Se a lousa apagar, alguém copia do caderno em dez minutos. Se o caderno queimar, **acabou**. Ninguém fotografa a lousa. Fotografe o caderno, e confira se a foto **saiu nítida**.

```animacao
caderno-e-lousa-sonar
```

## O que salvar

| Onde | O que há | Precisa salvar? |
| --- | --- | --- |
| Banco PostgreSQL | Tudo | **Sim**, todo dia |
| `extensions/plugins` | Plugins que você instalou | Anote quais e a versão |
| Arquivo do Compose e variáveis | Como o servidor sobe | Sim, no Git (sem as senhas) |
| `data/es…` | Índice de busca | Não: é refeito do banco |
| `logs` | O que aconteceu | Só se alguém exigir |

## Faça a cópia

```bash
docker compose exec -T banco pg_dump -U sonar -Fc sonar > sonar.dump
ls -lh sonar.dump | awk '{ print $5 }'
```

```text saída
6.7M
```

`-Fc` cria um arquivo compactado, que o `pg_restore` entende. O servidor continuou no ar o tempo todo: o PostgreSQL entrega uma **fotografia** coerente, mesmo com análises chegando.

## Prove que ele volta

Restaure em um banco **de mentira**, ao lado, e conte os projetos:

```bash
docker compose exec banco createdb -U sonar teste_volta
docker compose exec -T banco pg_restore -U sonar -d teste_volta < sonar.dump
for b in sonar teste_volta; do
  docker compose exec banco psql -U sonar -d $b -tAc \
    "select '$b', count(*) from projects"
done
docker compose exec banco dropdb -U sonar teste_volta
```

```text saída
sonar|78
teste_volta|78
```

Números iguais. **Agora** é um backup.

## Todo dia, sozinho

```bash backup.sh
#!/usr/bin/env bash
set -euo pipefail
cd /opt/sonarqube
destino=/backup/sonar-$(date +%F).dump
docker compose exec -T banco pg_dump -U sonar -Fc sonar > "$destino.parcial"
mv "$destino.parcial" "$destino"
find /backup -name 'sonar-*.dump' -mtime +14 -delete
```

O nome `.parcial` evita confundir uma cópia interrompida com uma boa. Mande o arquivo para **outra máquina**: se o disco do servidor morrer, o backup morre junto.

```ramos
Preciso restaurar de verdade
Perdi só a busca da tela -> Não restaure: apague o índice e reinicie
Apagaram um projeto sem querer -> Só a volta inteira o traz; pese o que se perde
A máquina morreu -> Suba outra com a mesma versão e restaure
```

> [!nao] O backup tem segredos
>
> Nele estão e-mails, permissões e trechos de código. Guarde com o mesmo cuidado do servidor, e cifre se for para fora da empresa.

> [!atencao] Fotografe o caderno
>
> O banco é o caderno, e o índice é a lousa. Cópia todo dia, em outra máquina, e uma volta de teste por mês.
