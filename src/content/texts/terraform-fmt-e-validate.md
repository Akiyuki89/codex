> [!definicao]
>
> **`terraform fmt`** arruma a aparência do código. **`terraform validate`** confere se ele é coerente: se os blocos existem, se os tipos batem e se o que você cita foi declarado.

> [!analogia] O corretor da redação
>
> Um professor corrige a **letra e as margens**. Outro confere se as **frases fazem sentido**. Nenhum dos dois sabe se a história é verdadeira. Isso só se descobre conferindo com o mundo.

```animacao
corretor-de-redacao-terraform
```

## fmt

```hcl main.tf
resource "local_file" "nota" {
filename="nota.txt"
    content =   "oi"
}
```

```bash
terraform fmt -diff
```

```diff
 resource "local_file" "nota" {
-filename="nota.txt"
-    content =   "oi"
+  filename = "nota.txt"
+  content  = "oi"
 }
```

Ele alinhou os sinais de igual e acertou os espaços. Não existe opção de estilo: o formato é **um só** para o mundo inteiro, e isso acaba com a discussão.

| Opção | Para quê |
| --- | --- |
| `-recursive` | Entrar nas subpastas |
| `-check` | Não mudar nada; sair com erro se algo estiver fora |
| `-diff` | Mostrar a diferença |

## validate

```hcl quebrado/main.tf
resource "local_file" "nota" {
  filname = "nota.txt"
  content = "oi"
}
```

```bash
terraform validate
```

```text saída
╷
│ Error: Missing required argument
│   on main.tf line 1, in resource "local_file" "nota":
│    1: resource "local_file" "nota" {
│ The argument "filename" is required, but no definition was found.
╵
╷
│ Error: Unsupported argument
│   on main.tf line 2, in resource "local_file" "nota":
│    2:   filname = "nota.txt"
│ An argument named "filname" is not expected here. Did you mean "filename"?
╵
```

Pegou o erro de digitação, sugeriu o nome certo e avisou do argumento que ficou faltando. Tudo sem nuvem e sem senha.

Ele também acusa uma variável que ninguém declarou. Os erros podem vir em etapas: consertou um, rode de novo, que aparece o próximo.

## O que cada um enxerga

| Erro | fmt | validate | plan | apply |
| --- | --- | --- | --- | --- |
| Falta fechar uma chave | Sim | Sim | Sim | Sim |
| Argumento que não existe | | Sim | Sim | Sim |
| Tipo de máquina inventado | | Às vezes | Sim | Sim |
| Nome de bucket já usado por outra pessoa | | | | **Só aqui** |

Cada comando pega um pouco mais, e custa um pouco mais de tempo.

## No CI

```bash
terraform fmt -check -recursive
terraform init -backend=false
terraform validate
```

`validate` precisa do `init`, porque pergunta ao provider quais campos existem. Com `-backend=false`, ele não precisa de senha.

> [!sim] Ligue o formatar ao salvar
>
> No VS Code, com a extensão da HashiCorp, `editor.formatOnSave` resolve o `fmt` para sempre.

> [!nao] Tratar “validate passou” como “vai funcionar”
>
> Ele confere a gramática. Quem confere a realidade é o plano.

> [!atencao] Para ir além
>
> Regras da nuvem, como um tipo de máquina que não existe, são trabalho do [TFLint](/conceitos/tflint).
