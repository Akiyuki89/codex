> [!definicao]
>
> O **grafo** é o mapa de quem depende de quem. O Terraform o monta a partir das citações no código e o percorre para criar as peças na ordem certa.

> [!analogia] O almoço de domingo
>
> Arroz, feijão e salada podem ser feitos **ao mesmo tempo**. O molho precisa do tomate picado. Com quatro bocas no fogão, o almoço demora o tempo do prato **mais demorado**, e não a soma de todos.

```animacao
almoco-de-domingo-terraform
```

## Ver o mapa

```hcl main.tf
resource "terraform_data" "rede" {}

resource "terraform_data" "banco" {
  input = terraform_data.rede.id
}

resource "terraform_data" "api" {
  input = "${terraform_data.rede.id} ${terraform_data.banco.id}"
}

resource "terraform_data" "bucket" {}
```

```bash
terraform graph
```

```text saída
digraph G {
  rankdir = "RL";
  node [shape = rect, fontname = "sans-serif"];
  "terraform_data.api" [label="terraform_data.api"];
  "terraform_data.banco" [label="terraform_data.banco"];
  "terraform_data.bucket" [label="terraform_data.bucket"];
  "terraform_data.rede" [label="terraform_data.rede"];
  "terraform_data.api" -> "terraform_data.banco";
  "terraform_data.banco" -> "terraform_data.rede";
}
```

A seta `a -> b` se lê “`a` precisa de `b`”. O `bucket` está solto. A API também cita a rede, mas essa seta foi omitida: quem espera o banco já esperou a rede.

Com o programa Graphviz, vira imagem:

```bash
terraform graph | dot -Tsvg > mapa.svg
```

## Provando o paralelismo

Dei um tempo a cada peça: rede 2 segundos, banco 2, API 1 e bucket 4. A soma dá 9.

```text time terraform apply
5,0 segundos
```

É o caminho rede, banco, API: 2 + 2 + 1, mais o tempo do próprio Terraform. O bucket correu ao lado e não atrasou ninguém.

Agora com uma peça por vez:

```text time terraform apply -parallelism=1
9,0 segundos
```

## O que dá para fazer com isso

- **Demorado?** Procure o caminho mais longo, e não a peça mais lenta.
- **`depends_on` a mais** alonga o caminho sem motivo.
- **Muitas peças soltas?** `-parallelism=30` ajuda, até a nuvem reclamar de excesso de pedidos.

> [!nao] Tentar controlar a ordem mudando os arquivos de lugar
>
> A ordem no texto não significa nada. Só as ligações contam.

> [!atencao] O nome técnico
>
> É um DAG, um grafo dirigido **sem ciclos**. O “sem ciclos” é a parte importante: se A precisa de B e B precisa de A, não há por onde começar, e o Terraform mostra o erro `Cycle`.
