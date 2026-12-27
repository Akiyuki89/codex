> [!definicao]
>
> O `pg_hba.conf` é a lista da **portaria**: de qual endereço, para qual banco, com qual usuário e com que **prova de identidade** alguém pode tentar entrar. **TLS** cifra a conversa no caminho.

> [!analogia] A portaria do prédio
>
> O porteiro tem uma lista. “Morador, pela garagem: **controle**. Visitante, pela rua: **documento**. Qualquer outro: **não entra**.” Ele lê **de cima para baixo** e para na primeira linha que serve. Se a primeira diz “qualquer um entra”, o resto da lista é enfeite.

```animacao
lista-do-porteiro
```

## Uma lista de exemplo

```properties
# tipo    banco   usuário      endereço         prova
local     all     postgres                      peer
hostssl   loja    loja_app     10.0.1.0/24      scram-sha-256
hostssl   loja    relatorios   10.0.2.15/32     scram-sha-256
```

- **`local`** — conexão de dentro do próprio servidor. `peer` confere o usuário do sistema.
- **`hostssl`** — pela rede, **só cifrada**.
- **`10.0.1.0/24`** — a faixa de endereços da aplicação.

Quem não combina com nenhuma linha recebe `no pg_hba.conf entry for host...` e fica de fora.

Depois de editar, recarregue, sem derrubar ninguém:

```sql
SELECT pg_reload_conf() AS recarregou;
```

| recarregou |
| --- |
| true |

E confira o que ele entendeu, inclusive erros de digitação:

```sql
SELECT line_number AS linha, type, database, user_name, auth_method, error FROM pg_hba_file_rules;
```

Linha com `error` preenchido está sendo ignorada.

## As provas

| Método | É |
| --- | --- |
| `scram-sha-256` | Senha, sem que ela passe pela rede. **Use este** |
| `cert` | Certificado do cliente. Ótimo entre servidores |
| `peer` | O usuário do sistema operacional |
| `ldap`, `oauth` | O login da empresa |
| `md5` | Antigo. O PostgreSQL 19 já reclama dele |
| `trust` | Entra **sem prova nenhuma** |

> [!nao] trust para resolver logo
>
> “Só até funcionar.” Cinco anos depois, continua lá, e qualquer máquina da rede é superusuária.

## A outra ponta: o cliente

Cifrar não basta: é preciso saber **com quem** se fala.

| `sslmode` | Cifra? | Confere o servidor? |
| --- | --- | --- |
| `prefer` (padrão) | Se der | Não |
| `require` | Sim | Não |
| `verify-full` | Sim | **Sim** |

```text
postgresql://loja_app@banco.exemplo.com/loja?sslmode=verify-full&sslrootcert=system
```

Com `require`, um impostor no meio do caminho mostra um certificado qualquer, e o cliente aceita.

## Antes da lista

O `listen_addresses` diz em quais redes o servidor **escuta**, e o firewall diz quem chega até ele. O `pg_hba.conf` é a **terceira** barreira. Banco de dados não deve ter endereço público.

> [!atencao] Ver quem está cifrado
>
> `SELECT pid, ssl, version FROM pg_stat_ssl;` lista cada conexão. Um `false` vindo da rede é uma senha e um monte de dados passando à vista.
