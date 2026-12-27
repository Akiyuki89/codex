> [!definicao]
>
> Na **inferência dedicada**, você escolhe um modelo e uma placa de vídeo, e a DigitalOcean monta um endereço que **só você** usa. Não divide fila com ninguém. Em troca, paga pela hora da placa, perguntando ou não.

> [!analogia] O ônibus fretado
>
> Para ir ao trabalho sozinho, táxi. Para levar 40 funcionários todo dia, vale **fretar um ônibus**. O preço é o mesmo com 40 ou com 2 passageiros. Se ele rodar vazio, você paga por bancos vazios.

```animacao
onibus-fretado-digitalocean
```

## Serverless ou dedicada

| Pergunta | Serverless | Dedicada |
| --- | --- | --- |
| Paga por | Tokens | Hora de GPU |
| Sem uso | Zero | Cobra igual |
| Modelo ajustado por você | Não | Sim |
| Vizinhos na mesma fila | Sim | Não |
| Regiões | Não se escolhe | `atl1`, `nyc2` e `tor1` |

## A conta da virada

Uma H100 custa US$ 4,41 por hora, cerca de US$ 3.200 por mês ligada direto (27/12/2026). Se o mesmo serviço em tokens sairia por US$ 300, fique no serverless. Se sairia por US$ 8 mil, e a placa aguenta o movimento, a dedicada ganha. Meça antes: o número de pedidos que uma placa aguenta depende do modelo e do tamanho dos textos.

## Criar

Primeiro, veja o que combina com o quê:

```bash
doctl dedicated-inference get-sizes
doctl dedicated-inference get-gpu-model-config
```

```hcl modelo.tf
resource "digitalocean_dedicated_inference" "resumos" {
  name                   = "resumos-do-quiosque"
  region                 = "atl1"
  vpc_uuid               = digitalocean_vpc.ia.id
  enable_public_endpoint = false

  model_deployments {
    model_slug     = "mistral/mistral-7b-instruct-v3"
    model_provider = "hugging_face"

    accelerators {
      type             = "prefill_decode"
      accelerator_slug = "gpu-mi300x1-192gb"
      scale            = 1
    }
  }
}

resource "digitalocean_vpc" "ia" {
  name     = "ia-atl1"
  region   = "atl1"
  ip_range = "10.40.0.0/20"
}
```

`scale` é o número de placas iguais atendendo juntas. Modelos com acesso restrito pedem um token do Hugging Face, em `hugging_face_token_wo`, que não fica gravado no estado.

## Usar

```bash
doctl dedicated-inference list
doctl dedicated-inference create-token ID_DA_INFERENCIA --token-name api-quiosque
```

O formato do pedido é o mesmo do serverless, trocando o endereço e o nome do modelo. O endereço privado usa um certificado próprio, que você baixa no painel e informa ao programa.

## Trazer o seu modelo

O **BYOM** importa pesos do Hugging Face ou de um bucket do [Spaces](/conceitos/spaces). Regras de hoje: só arquivos Safetensors, até 200 GB, licença aberta aprovada e importação pelo painel. A guarda dos pesos custa US$ 5 por mês.

> [!atencao] Esqueceu, pagou
>
> Uma placa ligada em um teste de sexta-feira custa mais de US$ 300 até segunda. Ponha a data de apagar na agenda e crie um [alerta de cobrança](/conceitos/precos-da-digitalocean) antes do teste.

> [!sim] Dois passos para produção
>
> Ajuste e valide com o serverless, que não cobra parado. Mude para a dedicada quando a conta ou a demora provarem que vale.
