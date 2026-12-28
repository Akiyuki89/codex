> [!definicao]
>
> Uma **MicroVM** é uma máquina virtual **bem leve**, que roda uma imagem de contêiner. Ela tem o próprio kernel, então é mais isolada que um contêiner comum. Quando ninguém usa, ela **pausa**; no pedido seguinte, **volta de onde parou**.

> [!analogia] O filme pausado
>
> Você para o filme no meio para atender à porta. Ao voltar, aperta o botão, e ele segue da **mesma cena**. Não precisa ver desde o começo, como em uma função que nasce do zero. E, enquanto está pausado, a televisão não gasta quase nada.

```animacao
filme-pausado-digitalocean
```

## Entre a função e o Droplet

| | [Function](/conceitos/digitalocean-functions) | MicroVM | [Droplet](/conceitos/droplets) |
| --- | --- | --- | --- |
| Guarda estado | Não | Sim, mesmo pausada | Sim |
| Paga parada | Não | Só o armazenamento | Tudo |
| Isolamento | Da plataforma | Kernel próprio | Máquina própria |
| Você cuida do sistema | Não | Só da imagem | De tudo |

## Para que serve

- **Agente de IA** que precisa executar comandos sem chegar perto do seu servidor.
- **Código de estranhos**: um site de exercícios de programação, por exemplo.
- **Um ambiente por usuário**, usado dez minutos por dia.

## Criar

```bash
doctl compute microvm create teste-nginx \
  --oci-ref docker.io/library/nginx:latest \
  --region mkc1 --cpu 1 --memory 2048 --http-port 80
doctl compute microvm list
doctl compute microvm exec ID_DA_MICROVM -- nginx -v
doctl compute microvm delete ID_DA_MICROVM
```

Cada MicroVM ganha um endereço HTTPS, que exige uma credencial no cabeçalho `Authorization`. Prefira o **token de acesso** da própria MicroVM, que só abre aquela.

## Limitar para onde ela fala

```hcl microvm.tf
resource "digitalocean_microvm" "agente" {
  name       = "agente-1"
  region     = "mkc1"
  http_port  = 8080
  networking = "public"

  source {
    oci_ref = "docker.io/library/python:3.14-slim"
  }

  size {
    cpu    = 1
    memory = 2048
  }

  auto_pause {
    enabled      = true
    idle_timeout = "5m"
  }

  egress_policy {
    default_action = "deny"
    rule {
      domain = "api.example.com"
    }
  }
}
```

Com `default_action = "deny"`, o código lá dentro só alcança o que está na lista. Se um agente for enganado, ele não consegue mandar seus dados para outro lugar.

## Preço

Em 27/12/2026: US$ 0,022 por vCPU e US$ 0,0085 por GiB de memória, por hora **rodando**, cobrados por segundo. O armazenamento custa US$ 0,05 por GiB ao mês, mesmo pausada. Uma de 1 vCPU e 2 GiB custa US$ 0,039 por hora de uso.

## Limites

- Só na região `mkc1`, e só imagem `linux/amd64`. Ela ficou disponível para todos em 17 de novembro de 2026.
- A pausa automática não desliga; o máximo de espera vai de 1 a 4 horas, conforme a conta.
- Não roda Docker dentro dela.
- Depois de criada, não muda de tamanho, imagem ou rede.

> [!sim] Começar já aquecida
>
> Um **checkpoint** guarda memória e disco. Prepare uma MicroVM com tudo carregado, tire o checkpoint e crie as próximas a partir dele.

> [!nao] Site que recebe visitas o dia todo
>
> Se ela nunca pausa, o preço por hora passa o de um serviço no [App Platform](/conceitos/app-platform). A graça está em ficar parada.

> [!atencao] Checkpoint esquecido cobra
>
> Apagar a MicroVM não apaga os checkpoints dela. Liste e remova os que não usa.
