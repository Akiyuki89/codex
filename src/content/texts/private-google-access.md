> [!definicao]
>
> O **Private Google Access** é uma opção da **sub-rede** que permite a máquinas **sem IP externo** chamarem as APIs do Google, como Cloud Storage, BigQuery e Artifact Registry.

> [!analogia] A porta dos funcionários
>
> A loja do shopping precisa buscar mercadoria no depósito do próprio shopping. Sem a porta interna, o funcionário teria de **sair para a rua** e entrar de novo. O Private Google Access abre a **porta interna**.

```animacao
porta-dos-funcionarios
```

## Ligar

```bash
gcloud compute networks subnets update loja-app \
  --region=southamerica-east1 \
  --enable-private-ip-google-access
```

No Terraform, é a linha `private_ip_google_access = true` da [sub-rede](/conceitos/vpc-do-gcp).

## Quem resolve o quê

Três nomes parecidos confundem todo mundo:

| Nome | Dá acesso a | Como |
| --- | --- | --- |
| **Private Google Access** | APIs do Google | Opção da sub-rede |
| **Private Service Connect** | APIs do Google **ou** um serviço de alguém | Um IP interno seu |
| **Private Services Access** | Serviços como o Cloud SQL, em uma rede do Google | Ligação entre redes, com uma faixa reservada |

```ramos
O que a máquina precisa alcançar?
Cloud Storage, BigQuery, Pub/Sub -> Private Google Access
Um banco Cloud SQL com IP privado -> Private Service Connect ou Private Services Access
Uma API da internet, como a do correio -> Cloud NAT
Nada fora da rede -> Nenhum dos três
```

## Os dois endereços especiais

| Nome | Faixa | Para que serve |
| --- | --- | --- |
| `private.googleapis.com` | `199.36.153.8/30` | Quase todas as APIs, alcançável até do escritório por VPN |
| `restricted.googleapis.com` | `199.36.153.4/30` | Só as APIs protegidas pelo [VPC Service Controls](/conceitos/vpc-service-controls) |

Para usar um deles, você cria uma zona de DNS privada que aponta `*.googleapis.com` para a faixa. No dia a dia, sem perímetro de segurança e sem escritório ligado, a opção da sub-rede basta.

> [!dominio]
>
> A VM usa o nome público de sempre, `storage.googleapis.com`, e o IP de destino é público. Mesmo assim, o pacote **não passa pela internet**: ele é encaminhado por dentro da rede do Google. É por isso que a rota padrão precisa existir, mesmo em uma rede sem saída.

> [!atencao] Removeu a rota 0.0.0.0/0 por segurança?
>
> O Private Google Access para junto, porque ele depende dela. A saída é criar uma rota só para as faixas `199.36.153.x` e o DNS privado correspondente.
