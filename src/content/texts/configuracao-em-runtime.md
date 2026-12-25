```ramos
api:1.4.0 (a mesma imagem)
Notebook: DATABASE_URL aponta para o banco local
Homologação: aponta para o banco de testes
Produção: aponta para o banco real
```

> [!dominio]
>
> Construa **uma vez**. Configure em cada lugar.

## Passar variáveis

```bash
docker run -e PORT=4000 -e LOG_LEVEL=debug minha-api
docker run --env-file .env.local minha-api
docker run -e DATABASE_URL minha-api   # pega o valor do seu terminal
```

> [!atencao] As aspas do `--env-file`
>
> No `docker run`, `NOME="valor"` entrega o valor **com** as aspas. O Compose tira as aspas. Escreva sem elas.

## Trocar outras coisas

| Opção | Troca |
| --- | --- |
| `--user 1000:1000` | O usuário e o grupo. Sem o segundo número, o grupo é o do root |
| `-w /outra` | A pasta de trabalho |
| `--entrypoint sh` | O programa |
| `--hostname api-1` | O nome da máquina lá dentro |
| `--label time=pagamentos` | Uma etiqueta, para filtrar depois |

```bash
docker ps --filter label=time=pagamentos
```

## Falhe cedo

```ts config.ts
const { DATABASE_URL } = process.env;
if (!DATABASE_URL) {
  console.error("Falta a variável DATABASE_URL");
  process.exit(1);
}
```

É melhor não subir do que subir e quebrar na primeira venda.

> [!atencao] Mudar o `.env` não muda quem já está no ar
>
> O container lê as variáveis na **criação**. Um `docker restart` não basta: recrie.

> [!nao] Senha em `-e` em produção
>
> Ela aparece no `docker inspect`, no histórico do terminal e, às vezes, no log de erro. Veja [Secrets](/conceitos/secrets-no-docker).
