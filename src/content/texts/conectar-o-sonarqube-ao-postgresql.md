> [!definicao]
>
> O SonarQube precisa de um **banco de dados** para guardar tudo. O recomendado é o **PostgreSQL**. Se você não configurar nenhum, ele usa um embutido, o **H2**, que existe só para experimentar.

> [!analogia] O bloquinho e o livro-caixa
>
> Para anotar um recado, um **bloquinho** serve. Para a contabilidade da oficina, não: as folhas soltam, só uma pessoa escreve por vez, e ninguém consegue **passar a limpo** depois. Quem começou o ano no bloquinho recomeça em fevereiro, com o livro-caixa **em branco**.

```animacao
bloquinho-e-livro-caixa-sonar
```

## As três variáveis

```yaml trecho
environment:
  SONAR_JDBC_URL: jdbc:postgresql://banco:5432/sonar
  SONAR_JDBC_USERNAME: sonar
  SONAR_JDBC_PASSWORD: ${SENHA_DO_BANCO}
```

```text lendo o endereço
jdbc:postgresql://banco:5432/sonar
                  |     |    |
                  |     |    nome do banco
                  |     porta
                  nome do serviço no Compose
```

Dentro do Compose, `banco` é o nome do serviço, e não `localhost`. Para o contêiner do SonarQube, `localhost` é **ele mesmo**.

## Um banco que já existe

O usuário precisa poder **criar tabelas** no próprio espaço:

```sql
CREATE USER sonar WITH PASSWORD 'troque-esta-senha';
CREATE DATABASE sonar OWNER sonar ENCODING 'UTF8';
```

Com ele como dono do banco, não falta permissão.

## Confira a ligação

```text o log da subida
Create JDBC data source for jdbc:postgresql://banco:5432/sonar
Connected to local Elasticsearch: [http://localhost:9001]
```

```bash
docker compose exec banco psql -U sonar -d sonar -tAc \
  "select count(*) from information_schema.tables where table_schema = 'public'"
```

```text tabelas que o servidor criou sozinho
193
```

## Não mexa nas tabelas

Leia pela [API](/conceitos/usar-a-web-api-do-sonarqube). As tabelas mudam de uma versão para outra sem aviso, e um relatório que consulta o banco direto quebra na primeira atualização.

```ramos
Não conecta
Connection refused -> Endereço ou porta errados, ou o banco ainda não subiu
password authentication failed -> Senha diferente da que criou o volume
database "sonar" does not exist -> O banco não foi criado, ou o nome está errado
permission denied for schema public -> O usuário não é dono do banco
```

> [!sim] Trocar a senha só no .env não funciona
>
> O PostgreSQL grava a senha na **primeira** subida, dentro do volume. Mudar a variável depois muda só o lado do SonarQube. Troque também no banco, com `ALTER USER sonar WITH PASSWORD '…'`.

> [!nao] O aviso no rodapé
>
> Se a página mostra que o banco embutido é só para avaliação, você está no bloquinho. Mude antes de o time começar a usar: a história dele não é aproveitada.

> [!atencao] Livro-caixa desde o primeiro dia
>
> Três variáveis e um PostgreSQL. O bloquinho é para dar uma olhada, e vai para o lixo depois.
