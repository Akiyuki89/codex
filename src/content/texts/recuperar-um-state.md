> [!definicao]
>
> Perder o estado é perder a **anotação**, e não a infraestrutura. O site continua no ar. O perigo é aplicar com o caderno em branco: o Terraform tenta criar tudo de novo.

> [!analogia] O bibliotecário sem o fichário
>
> O fichário pegou fogo. Os livros estão **todos na estante**. Ninguém compra a biblioteca de novo: ou se acha a cópia do fichário, ou se anda pelas estantes refazendo as fichas.

```animacao
fichario-queimado-terraform
```

## Pare

```ramos
O que aconteceu?
O plano quer criar tudo -> Estado vazio ou lugar errado
Erro ao ler o arquivo -> Arquivo estragado
Alguns recursos sumiram -> Gravação interrompida
```

Antes de tudo, confira se o arquivo **sumiu mesmo**. Pasta errada, workspace errado ou `key` trocada no backend dão o mesmo sintoma, e são a causa mais comum.

## Caminho 1: a versão anterior no bucket

O arquivo estragou:

```text terraform plan
│ Error: Unsupported state file format
│ The state file could not be parsed as JSON: syntax error at byte offset 12.
│ Error: Unsupported state file format
│ The state file does not have a "version" attribute, which is required to
```

Liste as versões:

```bash
aws s3api list-object-versions --bucket ipe-estado --prefix site.tfstate \
  --query 'Versions[].[LastModified, Size, IsLatest]' --output text
```

```text saída
12	True
1190	False
```

(Escondi a coluna de data.) A atual tem poucos bytes; a boa é a de baixo. Copie por cima:

```bash
boa=$(aws s3api list-object-versions --bucket ipe-estado --prefix site.tfstate \
  --query 'Versions[1].VersionId' --output text)
aws s3api copy-object --bucket ipe-estado --key site.tfstate \
  --copy-source "ipe-estado/site.tfstate?versionId=$boa"
terraform plan
```

```text o fim da saída
No changes. Your infrastructure matches the configuration.
```

## Caminho 2: o backup local

No backend local, o Terraform guarda a versão anterior ao lado:

```bash
cp terraform.tfstate.backup terraform.tfstate
terraform plan
```

## Caminho 3: reconstruir

Sem cópia nenhuma, escreva um bloco [`import`](/conceitos/importar-recursos-no-terraform) para cada recurso do código. O código já existe; faltam só os identificadores, que estão no painel da nuvem.

**Reconstruir com calma**

```fluxo
Comece pelo que tem dados: bancos e buckets
Depois a rede
Por último, o que pode ser recriado sem dor
O fim é um plano sem nenhuma mudança
```

## Para não passar por isso de novo

- [ ] Versionamento ligado no bucket do estado
- [ ] Trava ligada
- [ ] `prevent_destroy` no bucket
- [ ] Um ensaio de recuperação por ano

> [!nao] Rodar apply “para ver se ele se acha”
>
> Com o estado vazio, ele cria um segundo ambiente ao lado do primeiro. Agora você tem dois problemas.

> [!atencao] `errored.tfstate`
>
> Se a conexão cai na hora de gravar, o Terraform salva o estado novo em um arquivo com esse nome, na sua pasta. Não apague! `terraform state push errored.tfstate` devolve tudo ao lugar.
