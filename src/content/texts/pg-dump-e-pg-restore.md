> [!definicao]
>
> O `pg_dump` escreve num arquivo tudo o que é preciso para **recriar** um banco: tabelas, dados, índices, regras. O `pg_restore` lê esse arquivo e refaz.

> [!analogia] A receita e os ingredientes
>
> Ele não fotografa a cozinha: escreve a **lista completa** de como montá-la de novo, com cada ingrediente na medida. Serve para montar em **outra** casa, até de modelo mais novo. E demora: montar de novo leva mais tempo do que copiar a lista.

```animacao
lista-da-cozinha
```

## Fazer

```bash
pg_dump -Fc -d loja -f loja.dump
```

- **`-Fc`** — formato *custom*: comprimido, e deixa escolher o que restaurar.
- O retrato é do **instante em que começou**, coerente, com o banco funcionando.

Banco grande? Pasta e vários ajudantes ao mesmo tempo:

```bash
pg_dump -Fd -j 4 -d loja -f loja_dir
```

## Trazer de volta

```bash
createdb loja_nova
pg_restore -d loja_nova -j 4 --exit-on-error loja.dump
psql -d loja_nova -c 'ANALYZE'
```

Sem `--exit-on-error`, ele segue mesmo com falhas, e você só nota depois. E o `ANALYZE` evita consultas lentas na primeira hora.

## Só um pedaço

```bash
pg_restore -l loja.dump                      # lista o que há dentro
pg_restore -d loja -t clientes loja.dump     # só uma tabela
pg_dump -s -d loja                           # só a estrutura
```

## O que fica de fora

Os [roles](/conceitos/roles-no-postgresql) pertencem à instalação, não ao banco:

```bash
pg_dumpall --globals-only -f globais.sql
```

Esse arquivo contém os hashes das senhas. Guarde como segredo.

## Quando ele basta, e quando não

| | `pg_dump` | [Backup físico com WAL](/conceitos/pitr) |
| --- | --- | --- |
| Copia | Os objetos, em lógica | Os arquivos, byte a byte |
| Volta para | A hora do dump | **Qualquer instante** |
| Outra versão do PostgreSQL | **Sim** | Não |
| Um terabyte | Muitas horas | Bem mais rápido |

> [!sim] Bom para
>
> Bancos pequenos, cópia para desenvolvimento, troca de versão, guardar uma tabela.

> [!nao] Única proteção de um banco crítico
>
> Dump às 3h, desastre às 17h: **14 horas** de vendas perdidas.

> [!atencao] Um dump é um programa
>
> Restaurar **executa** o que está no arquivo, com os seus poderes. Não restaure dump de origem desconhecida como superusuário.
