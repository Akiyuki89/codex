> [!definicao]
>
> **Imperativo** é dizer *como* fazer, passo por passo. **Declarativo** é dizer *o que* você quer no final e deixar a ferramenta descobrir os passos.

> [!analogia] O táxi e o caminho
>
> Você pode ditar cada curva: “vire à direita, siga duas quadras, vire à esquerda”. Se a rua estiver fechada, o roteiro quebra. Ou pode dizer só o **endereço**. O motorista olha onde está agora e escolhe o caminho.

```animacao
taxi-e-endereco-terraform
```

## O jeito imperativo

Um script que prepara duas pastas de um site:

```bash passos.sh
mkdir site
mkdir site/imagens
echo "Bem-vindo" > site/index.html
```

Na primeira vez, funciona. Rode de novo:

```text saída
mkdir: site: File exists
mkdir: site/imagens: File exists
```

O script não sabe que as pastas já existem. Ele só repete os passos. Para funcionar sempre, você teria de escrever um `if` para cada situação.

## O jeito declarativo

```hcl main.tf
resource "local_file" "pagina" {
  filename = "site2/index.html"
  content  = "Bem-vindo\n"
}
```

Isto não é um passo. É uma frase: “**existe** um arquivo com este nome e este conteúdo”. Na primeira vez, o Terraform cria:

```text primeira vez
local_file.pagina: Creating...
local_file.pagina: Creation complete after 0s [id=d67ba0fa86633fc7e8fbdedffaa2b58a1c797e4a]
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
```

Na segunda, ele olha, vê que está tudo no lugar e não faz nada:

```text segunda vez
No changes. Your infrastructure matches the configuration.
Apply complete! Resources: 0 added, 0 changed, 0 destroyed.
```

## E para apagar?

No script, você escreveria outro script. No declarativo, basta **tirar o bloco do arquivo**. O que não está mais descrito não deve mais existir:

```text saída
  # local_file.pagina will be destroyed
  # (because local_file.pagina is not in configuration)
local_file.pagina: Destruction complete after 0s
Apply complete! Resources: 0 added, 0 changed, 1 destroyed.
```

Isso é poderoso e perigoso pelo mesmo motivo. Por isso, sempre se lê o plano antes.

## Lado a lado

| | Imperativo | Declarativo |
| --- | --- | --- |
| Você escreve | Os passos | O resultado |
| Rodar duas vezes | Pode dar erro ou duplicar | Não muda nada |
| Saber o que existe | Você lembra | O arquivo conta |
| Exemplos | Bash, cliques no painel | Terraform, Kubernetes, SQL |

O SQL está na lista: em `SELECT nome FROM clientes`, você diz o que quer, e o banco decide como buscar.

> [!sim] Descreva o estado final
>
> “Quero três servidores” em vez de “crie mais um servidor”.

> [!nao] Misturar os dois mundos no mesmo recurso
>
> Criou pelo Terraform? Mude pelo Terraform. Um clique no painel deixa o arquivo contando uma história falsa.

> [!atencao] O passo a passo não some
>
> Alguém ainda executa os passos: a ferramenta. A diferença é que ela calcula a lista na hora, a partir do que encontra.
