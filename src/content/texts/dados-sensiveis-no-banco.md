> [!definicao]
>
> **Dado sensível** é o que causa dano se vazar: senhas, documentos, dados de saúde, cartões. Cada tipo tem um jeito certo de guardar, e às vezes o jeito é **não guardar**.

> [!analogia] Triturar, trancar ou nem anotar
>
> A senha você **tritura**: ninguém remonta o papel, só compara com outro triturado igual. O documento você **tranca** no cofre: dá para ler, com a chave. O código do cartão você **nem anota**.

```animacao
triturador-e-cofre
```

## O que fazer com cada um

| Dado | O que fazer |
| --- | --- |
| Senha | **Hash** próprio para senhas: Argon2id ou bcrypt |
| Código de segurança do cartão | **Nunca guardar**. É regra das bandeiras |
| Número do cartão | Deixe com o provedor de pagamento e guarde só o *token* dele |
| CPF, documento de saúde | **Criptografar**, com a chave fora do banco |
| Data de nascimento | Precisa mesmo? Às vezes basta “é maior de idade” |

## Hash não é criptografia

> [!sim] Hash
>
> Só **vai**. Serve para **conferir**: a senha digitada, triturada, dá o mesmo resultado?

> [!sim] Criptografia
>
> **Vai e volta**, com uma chave. Serve para o que você precisa **ler** depois.

```ts senha.ts
import { hash, verify } from "@node-rs/argon2";

const guardado = await hash("minha-senha");         // é isto que vai para o banco
const confere = await verify(guardado, "minha-senha"); // true
```

> [!nao] MD5 ou SHA-256 para senha
>
> São rápidos demais. Um computador comum testa bilhões por segundo. O hash de senha é **lento de propósito**.

## Mascarar para quem só consulta

O atendente precisa confirmar o e-mail, não copiá-lo:

```sql
CREATE VIEW atendimento AS
SELECT id, nome,
       regexp_replace(email, '^(.).*(@.*)$', '\1***\2') AS email,
       regexp_replace(telefone, '\d(?=(\D*\d){4})', '*', 'g') AS telefone
FROM clientes;

SELECT nome, email, telefone FROM atendimento ORDER BY id LIMIT 3;
```

| nome | email | telefone |
| --- | --- | --- |
| Ana | a***@exemplo.com | (**) *****-1111 |
| Bia | b***@exemplo.com | NULL |
| Caio | c***@exemplo.com | ** *****-2222 |

## Os vazamentos bobos

A maioria não é um gênio do crime. É:

- uma **cópia do banco de produção** no notebook de alguém;
- a senha do banco escrita **no código**, no GitHub;
- o banco **aberto para a internet**;
- dados pessoais no **log** da aplicação.

- [ ] O banco só aceita conexões da rede interna
- [ ] A conexão usa TLS
- [ ] O disco e os backups são criptografados
- [ ] O ambiente de testes usa dados inventados
- [ ] A senha do banco está num cofre de segredos

> [!atencao] Criptografar o disco não basta
>
> Protege se roubarem o **disco**. Quem entra com o usuário do banco lê tudo normalmente. Para o dado mais delicado, criptografe **na aplicação**, e o banco só vê letras embaralhadas.
