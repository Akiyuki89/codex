> [!definicao]
>
> Com o **Docker**, você liga o MongoDB a partir de uma **imagem**, que é um pacote com o programa e tudo de que ele precisa. Nada fica espalhado pelo seu computador.

> [!analogia] Quiosque de praia
>
> O quiosque chega montado: balcão, geladeira e luz. Você escolhe o lugar e abre. No fim do verão, leva embora. Só o **cofre** com o dinheiro fica guardado em outro lugar. O contêiner é o quiosque. O volume é o cofre.

```animacao
quiosque-de-praia-mongodb
```

## A receita

Crie uma pasta e, dentro dela, este arquivo:

```yaml compose.yaml
services:
  banco:
    image: mongo:8
    ports:
      - "127.0.0.1:27017:27017"
    environment:
      MONGO_INITDB_ROOT_USERNAME: admin
      MONGO_INITDB_ROOT_PASSWORD: troque-esta-senha
    volumes:
      - dados:/data/db

volumes:
  dados:
```

| Linha | O que faz |
| --- | --- |
| `image: mongo:8` | Usa a imagem oficial, na versão 8 |
| `127.0.0.1:27017` | Só o **seu** computador alcança o banco |
| `MONGO_INITDB_ROOT_…` | Cria o usuário administrador na primeira vez |
| `dados:/data/db` | Guarda os arquivos do banco em um volume |

## Ligar, usar e desligar

```bash
docker compose up -d
```

Entre no banco:

```bash
docker compose exec banco mongosh -u admin -p troque-esta-senha
```

Quando terminar:

```bash
docker compose down
```

Os dados continuam no volume. No próximo `up`, está tudo lá.

## Está vivo?

```bash
docker compose ps
docker compose logs banco --tail 20
```

No meio dos registros, procure a frase `Waiting for connections`. Ela diz que o banco terminou de ligar.

```ramos
O que você quer fazer?
Desligar e guardar os dados -> docker compose down
Desligar e apagar tudo -> docker compose down -v
Ver o que o banco está dizendo -> docker compose logs -f banco
Trocar de versão -> mude a imagem e leia as notas da versão antes
```

> [!nao] Porta aberta para o mundo
>
> Escrever `"27017:27017"`, sem o `127.0.0.1`, deixa o banco visível para toda a rede. Em um servidor com IP público, isso é a internet inteira. Robôs procuram bancos abertos o dia todo.

> [!nao] Mudei a senha no arquivo e nada aconteceu
>
> O usuário só é criado quando a pasta de dados está **vazia**. Depois disso, a variável é ignorada. Para trocar, mude a senha dentro do banco, ou apague o volume se for só estudo.

> [!atencao] E `mongo:latest`?
>
> Hoje pode ser a 9, amanhã a 10. Um dia você liga o computador e a versão mudou sozinha. Escreva sempre o número.
