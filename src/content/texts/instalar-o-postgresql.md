> [!definicao]
>
> Instalar o PostgreSQL é ligar o **servidor**, o programa que guarda os dados. Para conversar com ele, você usa um **cliente**: o `psql` no terminal, um programa com janelas ou a sua aplicação.

> [!analogia] O telefone do restaurante
>
> O servidor é o restaurante. O cliente é o **telefone**. Para pedir, você precisa do endereço, do número da porta, do seu nome e da senha. Restaurante aberto e ninguém atende? Quase sempre um desses quatro está errado.

```animacao
telefone-do-restaurante
```

## Com Docker

```bash
docker run -d --name meu-postgres \
  -e POSTGRES_PASSWORD=segredo \
  -p 127.0.0.1:5432:5432 \
  -v dados-pg:/var/lib/postgresql \
  postgres:19
```

- **`-e POSTGRES_PASSWORD`** — a senha do usuário `postgres`.
- **`-p 127.0.0.1:5432:5432`** — a porta, aberta só para **esta** máquina.
- **`-v dados-pg:...`** — guarda os dados fora do contêiner. Desde a versão 18, a pasta é `/var/lib/postgresql`, sem o `/data` no fim.

## Entrar

```bash
docker exec -it meu-postgres psql -U postgres
```

```text
psql (19.0)
Type "help" for help.

postgres=#
```

O `#` avisa que você é **superusuário**. Usuário comum vê `>`.

## Os comandos do psql

Começam com barra e são do **psql**, não do SQL:

| Digite | Mostra |
| --- | --- |
| `\l` | Os bancos |
| `\c loja` | Entra no banco `loja` |
| `\dt` | As tabelas |
| `\d clientes` | Colunas, índices e regras da tabela |
| `\x` | Liga e desliga o modo “uma coluna por linha” |
| `\timing` | Quanto cada consulta demorou |
| `\q` | Sai |

A lista completa está na [cola do psql](/conceitos/cheat-sheet-do-psql).

## A string de conexão

É assim que a sua aplicação encontra o banco:

```text
postgresql://usuario:senha@localhost:5432/loja
             └──┬──┘ └─┬─┘ └───┬───┘ └┬─┘ └┬─┘
             quem    senha   onde   porta banco
```

Se a senha tem `@` ou `/`, esses sinais precisam ser codificados: `@` vira `%40`.

## Não conectou?

| Mensagem | Quer dizer |
| --- | --- |
| `Connection refused` | O servidor está desligado, ou a porta está errada |
| `password authentication failed` | Usuário ou senha errados |
| `database "x" does not exist` | O banco não foi criado |
| `no pg_hba.conf entry` | O servidor [não aceita você vindo daí](/conceitos/pg-hba-e-tls) |

> [!nao] Porta aberta para o mundo
>
> `-p 5432:5432` publica o banco em **todas** as redes da máquina. Num servidor com IP público, robôs tentam senhas em minutos.

> [!atencao] Prefere janelas?
>
> DBeaver e pgAdmin são gratuitos e mostram as tabelas como planilhas. Use os dois mundos: janela para explorar, `psql` para o servidor remoto às três da manhã.
