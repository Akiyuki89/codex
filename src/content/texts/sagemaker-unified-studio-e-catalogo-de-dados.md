> [!definicao]
>
> O **SageMaker Unified Studio** é uma página da web onde a equipe de dados trabalha: consulta em SQL, abre um notebook, monta uma limpeza, treina um modelo. Por baixo, são os serviços que você já viu. O que ele acrescenta é o **projeto** em comum e um **catálogo** onde se descobre que dado existe, o que significa e quem é o dono.

> [!analogia] O quadro de classificados do condomínio
>
> O prédio tem furadeira, escada e carrinho de feira, cada um num apartamento. Ninguém sabe, e todo mundo compra de novo. Aí surge o **quadro de classificados**: "escada de 5 degraus, apto 42, peça à Lia". A escada não mudou de lugar. Mudou que agora dá para **achar**, saber **de quem é** e **pedir**.

```animacao
classificados-do-condominio-aws
```

## Dois SageMakers

O nome confunde muita gente, então vale separar:

| Nome | O que é |
|---|---|
| **SageMaker AI** | o serviço de treinar e publicar modelos, o "SageMaker" de sempre |
| **SageMaker Unified Studio** | a tela que junta dados, análise e IA |
| **SageMaker Catalog** | o catálogo de negócio dentro dela, feito sobre o Amazon DataZone |
| *Lakehouse* | o nome de juntar [S3](/conceitos/o-que-e-um-data-lake-no-lake-formation) e [Redshift](/conceitos/o-que-e-um-data-warehouse-no-redshift) num acesso só |

## As palavras da casa

**Como se organiza**

```arvore
dominio-quitanda # a empresa: pessoas, regras e glossário
  projeto-vendas # quem trabalha junto, com permissões e ferramentas
    dados # tabelas que o projeto produz
    notebooks # Python e SQL
    fluxos # tarefas com hora marcada
  projeto-entregas # outra equipe
  catalogo # o que os projetos publicaram para os demais
```

O domínio pode entrar com usuários do **IAM** ou do **IAM Identity Center**. O jeito do IAM é mais rápido de ligar, e as duas variedades têm diferenças de recurso: a documentação lista quais antes da escolha.

## O problema que o catálogo resolve

O catálogo **técnico** diz que existe a coluna `vl_liq_2` do tipo `double`. Isso não conta se tem imposto, de quem é, nem se alguém ainda atualiza. Dá para medir o tamanho do buraco com o catálogo do Glue. Duas tabelas, uma cuidada e outra não:

```py inventario.py
import boto3
for t in boto3.client("glue").get_tables(DatabaseName="quitanda")["TableList"]:
    colunas = t["StorageDescriptor"]["Columns"]
    explicadas = sum(len(c.get("Comment", "")) > 3 for c in colunas)
    print(f"{t['Name']:12} dono: {t.get('Parameters', {}).get('dono', 'ninguém'):15} "
          f"descrição: {'sim' if t.get('Description') else 'não'}   colunas explicadas: {explicadas}/{len(colunas)}")
```

O resultado:

```text saída
vendas       dono: projeto-vendas  descrição: sim   colunas explicadas: 2/2
tmp_final_2  dono: ninguém         descrição: não   colunas explicadas: 0/3
```

(Saída do [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).) Rodar isso no lago inteiro costuma ser uma surpresa. O catálogo de negócio é o lugar de preencher o que falta: descrição, dono e termos de um **glossário** ("valor líquido: depois do desconto, antes do frete").

## Pedir em vez de copiar

**Como o projeto-entregas chega às vendas**

```fluxo
Procura | busca "pedidos pagos" no catálogo
Lê | descrição, dono, qualidade e de onde o dado veio
Pede | escreve o motivo
Dono aprova | pode liberar só algumas linhas ou colunas
Consulta | a tabela aparece no projeto, sem cópia
```

Para tabelas do Glue e do Redshift, a aprovação vira permissão de verdade, pelo [Lake Formation](/conceitos/permissoes-por-tabela-e-coluna-no-lake-formation) no caso do lago. Fica anotado quem pediu, por quê e quem aprovou. Quando a auditoria perguntar, a resposta existe.

Há ainda a **linhagem**: um desenho de onde a coluna nasceu e por quais tarefas passou. É a primeira coisa a abrir quando um número aparece errado.

## Quanto custa

O Unified Studio cobra pouco pela tela em si e muito pelo que se liga a partir dela: notebooks abertos, consultas no Athena, tarefas do Glue, Redshift. O catálogo tem uma faixa gratuita e cobra por pedidos, metadados guardados, processamento e sugestões de IA acima dela. Confira na página de preços do SageMaker, e ponha **etiqueta por projeto** para saber quem gastou.

## Quando é cedo demais

Três pessoas e vinte tabelas se entendem com um bom `Description` no Glue e um arquivo de texto. O catálogo passa a valer quando quem **produz** o dado e quem **usa** não se conhecem.

Nada deste artigo sobre a tela foi executado: o emulador não tem o Unified Studio. Só o inventário do Glue rodou.

> [!atencao] Catálogo cheio, ninguém em casa
>
> A empresa importa 4.000 tabelas de uma vez, todas sem dono e sem descrição. A busca por "clientes" devolve 60 resultados iguais, e as pessoas voltam a perguntar no corredor. Publique dez tabelas **bem cuidadas**, com dono que responde, e só então as próximas.
