> [!definicao]
>
> A **replicação lógica** copia **mudanças de linhas** de tabelas escolhidas, e não o servidor inteiro. O lado que tem os dados cria uma **publicação**; o que recebe, uma **assinatura**.

> [!analogia] A assinatura da revista
>
> A réplica física é um **irmão gêmeo**. A lógica é uma **revista**: a editora publica só o que quer, cada assinante escolhe quais receber e guarda na **própria** estante, junto com os livros dele.

```animacao
assinatura-da-revista
```

## Montar

Em quem publica:

```sql
CREATE PUBLICATION loja_pub FOR TABLE clientes, pedidos;
```

Em quem recebe, com as tabelas **já criadas**:

```sql
CREATE SUBSCRIPTION loja_sub
CONNECTION 'host=principal dbname=loja user=replicador password=...'
PUBLICATION loja_pub;
```

```text
NOTICE:  created replication slot "loja_sub" on publisher
CREATE SUBSCRIPTION
```

Ele copia o que já existe e, em seguida, acompanha o que muda. E quem recebe continua podendo gravar no próprio banco: não é só leitura.

Até o PostgreSQL 18, era preciso ligar `wal_level = logical` e reiniciar. No 19, com `replica`, ele **liga sozinho** quando a primeira assinatura aparece.

## Só uma parte

```sql
CREATE PUBLICATION recife_pub FOR TABLE clientes (id, nome, cidade) WHERE (cidade = 'Recife');
```

As colunas de fora, como o e-mail, nem saem do servidor de origem.

## Física ou lógica?

| | Física | Lógica |
| --- | --- | --- |
| Copia | O servidor inteiro | Tabelas escolhidas |
| Versão | A mesma | Pode ser outra |
| Destino aceita gravação | Não | Sim |
| `CREATE TABLE`, `ALTER TABLE` | Vão junto | **Não vão** |
| Serve para | Troca em caso de queda | Migrar, integrar, juntar dados |

## Trocar de versão quase sem parar

**Do 17 para o 19**

```fluxo
Subir o servidor novo com as mesmas tabelas
Assinar tudo e esperar alcançar
Parar as gravações por um instante
Conferir que o atraso é zero
Apontar a aplicação para o novo
```

## O que dá errado

- **Tabela sem chave primária.** `UPDATE` e `DELETE` falham na origem: ele não sabe qual linha mudar.
- **Conflito.** Quem recebe já tem aquele id, e a assinatura **para**. O log diz qual linha.
- **Coluna nova.** Crie primeiro no destino, depois na origem.
- **Sequências.** Até o 18, não eram copiadas, e o primeiro `INSERT` no servidor novo batia em id repetido. O 19 já as sincroniza.

> [!atencao] Desfaça na ordem
>
> Ao terminar, `DROP SUBSCRIPTION` no destino remove também o [slot](/conceitos/replication-slots) na origem. Se você desligar o destino antes, o slot fica órfão e segura o diário.
