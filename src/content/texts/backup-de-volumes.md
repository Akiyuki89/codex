## Banco de dados: use a ferramenta dele

```bash
docker exec db pg_dump -U app -Fc loja > loja.dump
```

```bash
docker exec db createdb -U app loja_teste
docker exec -i db pg_restore -U app -d loja_teste --no-owner < loja.dump
```

O `pg_dump` faz uma foto consistente com o banco **no ar**. E note o `-i` na volta: sem ele, o arquivo não entra.

> [!nao] `-t` no `exec` do backup
>
> `docker exec -t db pg_dump … > loja.dump` altera os fins de linha e corrompe o arquivo. Use sem `-t`.

## Arquivos: um tar

Um container temporário monta o volume e a sua pasta ao mesmo tempo:

```fluxo
Container temporário
Volume montado em /dados, só leitura
Sua pasta montada em /backup
tar de uma para a outra
```

```bash
docker run --rm -v uploads:/dados:ro -v "$PWD":/backup alpine \
  tar czf /backup/uploads.tar.gz -C /dados .
```

```bash
docker volume create uploads-novo
docker run --rm -v uploads-novo:/dados -v "$PWD":/backup:ro alpine \
  tar xzf /backup/uploads.tar.gz -C /dados
```

É assim também que se leva um volume para **outro servidor**: tar, `scp`, tar.

> [!atencao] Tar de um banco ligado
>
> Os arquivos mudam enquanto são copiados. Pare o banco antes ou, melhor, use o `pg_dump`.

> [!dominio]
>
> Um backup só existe depois que você **restaurou** um. E ele precisa morar em outra máquina.
