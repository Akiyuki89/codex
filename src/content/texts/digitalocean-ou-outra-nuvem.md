> [!definicao]
>
> Todas alugam computador pela internet. O que muda é o **tamanho do catálogo**, o **nível de controle** e o **trabalho** que sobra para você.

> [!analogia] Mercadinho ou hipermercado
>
> No **mercadinho** da esquina, você acha arroz, feijão e pão em três minutos. No **hipermercado**, há quarenta tipos de arroz, pneu e televisão, e você precisa do mapa. A **feira** é a mais barata, e você carrega tudo sozinho. Quem quer só jantar resolve no mercadinho.

```animacao
mercadinho-ou-hiper-digitalocean
```

## Lado a lado

| | VPS comum | DigitalOcean | AWS, Azure e Google Cloud |
| --- | --- | --- | --- |
| Catálogo | Servidor e pouco mais | Dezenas de serviços | Centenas |
| Aprender o básico | Rápido | Rápido | Leva semanas |
| Cobrança | Mensal fixa | Por segundo, com teto em muitos planos | Por muitos itens somados |
| Datacenter no Brasil | Depende da empresa | **Não** | **Sim**, em São Paulo |
| Permissão por recurso individual | Não | Limitada: por tipo de recurso | Detalhada |
| Serviços gerenciados | Poucos | Os principais | Quase tudo |
| Zonas dentro da região | Não | Não | Sim, nas principais regiões |

## O que você ganha na DigitalOcean

- **Menos peças entre a ideia e o site no ar.** Uma rede padrão já vem criada, e o painel cabe na cabeça.
- **Conta que dá para prever.** O tráfego excedente custa US$ 0,01 por GiB nos Droplets, e a franquia já vem no plano.
- **Padrões abertos.** Spaces fala a língua do S3, o DOKS é Kubernetes de verdade, e os bancos são PostgreSQL, MySQL e companhia. Isso facilita **sair**.

## O que você perde

- **Permissão fina.** Um [papel personalizado](/conceitos/times-e-papeis-na-digitalocean) diz “pode apagar Droplets”, não “pode apagar só este Droplet”. A saída é separar em times.
- **Regiões.** São poucas, e nenhuma na América do Sul.
- **Serviços muito específicos**, como uma fila gerenciada do tipo SQS ou um barramento de eventos do tipo EventBridge.
- **Certas exigências de contrato.** Confira as certificações na página *Trust* antes de prometer algo a um cliente grande.

## Perguntas que decidem

1. Os dados **precisam** ficar no Brasil? Vá de AWS, Azure ou Google Cloud.
2. A empresa já paga e já sabe usar outra nuvem? Fique nela.
3. É um produto novo, com equipe pequena? A DigitalOcean costuma bastar por muito tempo.
4. É um site só, sem mudança, com alguém que gosta de servidor? Uma VPS resolve.

> [!sim] Combine sem culpa
>
> Aplicação na DigitalOcean, e-mail num serviço especializado e DNS em outro lugar é um desenho comum. Nuvem não é time de futebol.

> [!nao] Escolher pela planilha de preço do servidor
>
> O servidor é a parte barata. Some o tempo de quem cuida, o banco, o backup e o tráfego antes de comparar.

> [!atencao] Planeje a saída no primeiro dia
>
> Contêiner, [Terraform](/conceitos/terraform-na-digitalocean) e banco padrão são a mala de rodinhas. Você talvez nunca se mude, mas negocia melhor quem consegue se mudar. Se já vem de outra nuvem, use a [tabela de equivalências](/conceitos/digitalocean-para-quem-vem-da-aws).
