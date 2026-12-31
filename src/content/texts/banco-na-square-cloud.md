> [!definicao]
>
> Um **banco gerenciado** é um banco que a Square Cloud instala, atualiza e mantém ligado. Você recebe o endereço, a senha e um certificado.

> [!analogia] O cofre com duas travas
>
> A primeira trava é a **senha**. A segunda é um **cartão** que só quem é da casa tem. Quem descobre a senha, sem o cartão, continua do lado de fora.

```animacao
cofre-de-duas-travas-square
```

## Criar

Pelo painel, escolha **PostgreSQL**, 1 GB, e marque a opção de **conectar a uma aplicação**. Pelo terminal:

```bash
squarecloud db create --type postgres --name recados --memory 1024
```

A senha aparece **uma vez**. Guarde.

## O certificado

Se você conectou o banco à aplicação ao criar, já existem lá:

| Variável | O que é |
| --- | --- |
| `DATABASE_URL` | Endereço, usuário e senha |
| `DATABASE_CERT_PATH` | Onde está o arquivo do certificado |

Se não, baixe em **Settings**, **Connection**, **Download certificate**, no formato PEM.

## Ligar a API

```js banco.js
import { readFileSync } from "node:fs";
import pg from "pg";

const caminho = process.env.DATABASE_CERT_PATH;
const certificado = caminho ? readFileSync(caminho, "utf8") : undefined;

const banco = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
  ssl: certificado
    ? { ca: certificado, cert: certificado, key: certificado }
    : false,
});

export async function listar() {
  const { rows } = await banco.query("SELECT id, texto FROM recados ORDER BY id");
  return rows;
}
```

O mesmo arquivo serve de autoridade, certificado e chave. Em casa, sem a variável, a conexão é a comum.

Deixe `sslmode` **fora** do endereço: com ele, o pacote `pg` ignora o objeto `ssl`.

## Criar a tabela

Rode o `migrar.js` do seu computador, com o endereço e o certificado, antes de publicar o código que usa a tabela. Ou use a tela de consulta do painel.

## Economizar

| Opção | Custo |
| --- | --- |
| Banco na Square Cloud | 1 GB do plano Standard |
| Postgres grátis de fora, como o Neon | Zero, com limite de tamanho e sono |
| SQLite em arquivo | Zero, só para uma cópia e projeto pequeno |

> [!sim] Backup do banco à parte
>
> Use `squarecloud db snapshot create`, além do backup da aplicação.

> [!nao] Pôr o `certificate.pem` no Git
>
> Ele tem a chave junto. Trate como senha: `.gitignore` e nada de mandar em conversa.

> [!atencao] Trocou a senha?
>
> `squarecloud db credentials reset` muda a senha ou o certificado. A API para de conectar até você atualizar a variável e reiniciar.
