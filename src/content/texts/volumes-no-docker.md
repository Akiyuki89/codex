```animacao
volume-sobrevive
```

```bash
docker volume create dados
docker run -d --name db \
  -e POSTGRES_PASSWORD=dev \
  -v dados:/var/lib/postgresql \
  postgres:18
```

Apague o container com `docker rm -f db`, rode o mesmo comando, e as tabelas estão lá.

> [!atencao] A pasta mudou no PostgreSQL 18
>
> Até a versão 17, o volume ia em `/var/lib/postgresql/data`. Da 18 em diante, vai em `/var/lib/postgresql`. Com o caminho antigo, a imagem nova se recusa a iniciar.

## Três jeitos de montar

| Tipo | Onde fica | Use para |
| --- | --- | --- |
| **Volume** | Pasta do Docker | Dados que precisam durar |
| **Bind mount** | Uma pasta sua | Código, em desenvolvimento |
| **tmpfs** | Memória | Temporários e segredos |

## As duas sintaxes

```bash
docker run -v dados:/dados alpine
docker run --mount type=volume,src=dados,dst=/dados alpine
```

São iguais. O `--mount` é mais longo e mais claro. E, em um *bind mount*, ele **avisa** quando a pasta não existe, enquanto o `-v` cria uma vazia.

## Do dia a dia

```bash
docker volume ls
docker volume inspect dados
docker run --rm -v dados:/d alpine ls -la /d   # espiar o que há dentro
docker volume rm dados
```

> [!atencao] Volume vazio copia o que está na imagem
>
> Na primeira vez que você monta um volume **novo**, o Docker copia para ele o que a imagem tinha naquela pasta. Depois disso, nunca mais. É por isso que atualizar a imagem não atualiza o que está no volume.

> [!nao] `docker compose down -v` sem pensar
>
> O `-v` apaga os volumes do projeto. É ótimo para zerar o ambiente de testes, e péssimo no lugar errado.
