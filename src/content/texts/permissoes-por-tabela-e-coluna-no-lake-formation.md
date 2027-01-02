> [!definicao]
>
> O **Lake Formation** guarda permissões parecidas com as de um banco de dados: "a Bia pode **ler** a tabela `clientes`, **menos** as colunas `cpf` e `telefone`, e **só** as linhas de São Paulo". Quem aplica a regra são os serviços que leem o [lago](/conceitos/o-que-e-um-data-lake-no-lake-formation): Athena, Glue, EMR, Redshift.

> [!analogia] A ficha com tarja
>
> No posto de saúde, a mesma ficha é vista por três pessoas. O médico lê tudo. A recepção recebe uma cópia com **tarja preta** no diagnóstico. E cada enfermeira só recebe as fichas **do andar dela**. Ninguém fez três fichários: é um só, com alguém no balcão pondo a tarja antes de entregar.

```animacao
ficha-com-tarja-aws
```

## Duas portas

Toda leitura passa por duas permissões, e as duas precisam dizer sim:

| Porta | Pergunta | Exemplo |
|---|---|---|
| **IAM** | pode usar o serviço? | `athena:StartQueryExecution`, `lakeformation:GetDataAccess` |
| **Lake Formation** | pode ver este dado? | `SELECT` em `clientes`, sem `cpf` |

A pessoa **não** recebe permissão no bucket. Se receber, lê o arquivo direto, e a tarja não vale nada. Essa é a falha mais grave e a mais comum.

## Liberar sem as colunas sensíveis

```bash
aws lakeformation grant-permissions \
  --principal DataLakePrincipalIdentifier=arn:aws:iam::123456789012:role/quitanda-analista \
  --permissions SELECT \
  --resource '{"TableWithColumns": {
      "DatabaseName": "quitanda", "Name": "clientes",
      "ColumnWildcard": {"ExcludedColumnNames": ["cpf", "telefone"]}}}'

aws lakeformation list-permissions \
  --query 'PrincipalResourcePermissions[].{tabela: Resource.TableWithColumns.Name, sem: Resource.TableWithColumns.ColumnWildcard.ExcludedColumnNames, pode: Permissions}'
```

```json saída
[
    {
        "tabela": "clientes",
        "sem": [
            "cpf",
            "telefone"
        ],
        "pode": [
            "SELECT"
        ]
    }
]
```

`ColumnWildcard` com exclusões quer dizer "todas, menos estas". Cuidado com ele: uma coluna nova, como `data_de_nascimento`, já nasce **visível**. Com dado pessoal, prefira o contrário, listando em `ColumnNames` só o que pode.

(O [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack) guarda a permissão e não a aplica a consultas. Na AWS, um `SELECT cpf` falha dizendo que a coluna não existe.)

## Linhas: o filtro

Um **filtro de dados** junta colunas e uma condição:

```json filtro.json
{
  "TableCatalogId": "123456789012",
  "DatabaseName": "quitanda",
  "TableName": "clientes",
  "Name": "so-sao-paulo",
  "RowFilter": { "FilterExpression": "estado = 'SP'" },
  "ColumnNames": ["id", "nome", "estado"]
}
```

Cria-se com `aws lakeformation create-data-cells-filter --table-data file://filtro.json` e libera-se o **filtro** para o papel, no lugar da tabela. O efeito é este:

```py tarja.py
clientes = [
    {"id": 1, "nome": "Bia", "cpf": "000.000.001-91", "estado": "SP"},
    {"id": 2, "nome": "Rui", "cpf": "000.000.002-72", "estado": "PE"},
    {"id": 3, "nome": "Lia", "cpf": "000.000.003-53", "estado": "SP"},
]
def ver(linhas, colunas, condicao):
    return [{c: l[c] for c in colunas} for l in linhas if condicao(l)]

for linha in ver(clientes, ["id", "nome", "estado"], lambda l: l["estado"] == "SP"):
    print(linha)
```

O resultado:

```text saída
{'id': 1, 'nome': 'Bia', 'estado': 'SP'}
{'id': 3, 'nome': 'Lia', 'estado': 'SP'}
```

## O grupo que deixa tudo aberto

Para não quebrar quem já usava o Glue, o Lake Formation nasce com um grupo especial, o **`IAMAllowedPrincipals`**, com permissão total sobre bancos e tabelas. Enquanto ele estiver lá, **as suas regras não valem**: quem tem permissão no IAM passa.

**Ligar de verdade**

```fluxo
Nomear um administrador do lago | uma pessoa ou papel, não o root
Registrar o local do S3 | o Lake Formation passa a cuidar dele
Dar as permissões certas | papel por papel
Tirar o IAMAllowedPrincipals | tabela por tabela
Tirar o acesso direto ao bucket | no IAM
Testar com o papel do analista | antes de avisar o time
```

Em um lago com gente usando, faça pelo **modo híbrido**: as regras novas valem só para quem você incluir, e o resto continua como estava.

## Etiquetas no lugar de listas

Com 5 tabelas, dá para liberar uma a uma. Com 500, não. As **LF-Tags** são etiquetas do lago:

| Etiqueta | Em que se cola | Quem recebe |
|---|---|---|
| `sensivel=sim` | colunas `cpf`, `telefone` | ninguém, fora a equipe de privacidade |
| `sensivel=nao` | o resto | analistas |
| `area=vendas` | banco `vendas` | time de vendas |

A permissão diz "analistas leem o que tiver `sensivel=nao`". Tabela nova, com etiqueta certa, já nasce com o acesso certo. É a mesma ideia do [controle por etiquetas](/conceitos/controle-por-etiquetas-abac-na-aws), e as LF-Tags são **outra coisa**, separada das etiquetas comuns de recursos.

## Conferir quem viu

O [CloudTrail](/conceitos/quem-fez-o-que-na-conta-no-cloudtrail) registra cada pedido de acesso com a pessoa, a tabela e a hora. Quando alguém perguntar "quem consultou CPF em dezembro?", a resposta existe.

> [!atencao] Testar com o administrador
>
> Você configura tudo, testa e vê todas as colunas. Claro: o seu usuário é administrador do lago. Assuma o papel do analista e rode a consulta com ele. E tente também `aws s3 cp` no arquivo: se funcionar, a porta dos fundos está aberta.
