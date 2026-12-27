> [!definicao]
>
> O **Infrastructure Manager** executa **Terraform** para você. Você aponta uma pasta, um repositório ou um bucket, e ele cria uma **implantação**, com histórico de revisões.

> [!analogia] Mandar a roupa para a lavanderia
>
> A roupa é sua, a receita de lavagem também. Mas a **máquina**, a água e o recibo de cada lavagem são da lavanderia. Você não compra máquina, e continua responsável por não misturar o vermelho com o branco.

```animacao
lavanderia-do-terraform
```

## Ensaiar e aplicar

```bash
# mostra o que mudaria
gcloud infra-manager previews create rede-ensaio \
  --location=southamerica-east1 \
  --service-account=projects/loja-prod/serviceAccounts/terraform@loja-prod.iam.gserviceaccount.com \
  --local-source=./rede

# aplica
gcloud infra-manager deployments apply rede \
  --location=southamerica-east1 \
  --service-account=projects/loja-prod/serviceAccounts/terraform@loja-prod.iam.gserviceaccount.com \
  --local-source=./rede \
  --input-values=ambiente=producao

gcloud infra-manager revisions list --deployment=rede --location=southamerica-east1
```

O código é Terraform **comum**, sem o bloco `backend`: o state é dele.

## Onde rodar o Terraform

| Lugar | Bom para |
| --- | --- |
| Seu computador | Aprender e testar |
| **Infrastructure Manager** | Time pequeno, tudo dentro do Google, sem esteira ainda |
| **GitHub Actions** ou Cloud Build | O plano aparece no pedido de mudança, com aprovação |
| HCP Terraform e parecidos | Muitas nuvens, regras e muitos times |

## Outros nomes que aparecem

| Nome | Situação |
| --- | --- |
| **Deployment Manager** | A ferramenta antiga, com formato próprio. Não comece nada com ela |
| **Config Connector** | Cria recursos do Google a partir de YAML do Kubernetes. Bom para quem já vive no GKE |

> [!atencao] Apagar a implantação apaga os recursos
>
> `deployments delete` destrói **tudo** o que ela criou. Para só parar de gerenciar, use `--delete-policy=abandon`.

> [!atencao] A versão do Terraform é a que ele oferece
>
> O serviço aceita uma lista de versões, em geral um pouco atrás da mais nova. Se o seu código usa um recurso recém-lançado, confira com `gcloud infra-manager terraform-versions list --location=southamerica-east1`.

> [!nao] Dar o papel de dono à conta que aplica
>
> É tentador, porque o primeiro erro de permissão some. A partir dali, quem consegue mandar código para a implantação é **dono do projeto**. Dê os papéis do que ela realmente cria.

> [!dominio]
>
> O serviço resolve **onde** o Terraform roda, e não **se** a mudança é boa. Sem um pedido de mudança com o plano à vista e outra pessoa lendo, ele só deixa mais fácil aplicar um erro. Combine: o `preview` roda no pedido, e o `apply`, depois do merge.
