> [!definicao]
>
> O Azure tem **quatro** balanceadores principais. Dois sabem HTTP e dois não. Dois são globais e dois são regionais.

## O quadro

| | Uma região | Várias regiões |
| --- | --- | --- |
| **HTTP e HTTPS** | [Application Gateway](/conceitos/application-gateway) | [Front Door](/conceitos/azure-front-door) |
| **Qualquer TCP ou UDP** | [Load Balancer](/conceitos/azure-load-balancer) | [Traffic Manager](/conceitos/traffic-manager) |

> [!dominio]
>
> As bordas se misturam um pouco: o Load Balancer tem um modo **global**, e o Application Gateway já aceita **TCP e TLS** puros. O quadro continua sendo o melhor ponto de partida.

```animacao
duas-perguntas
```

## Pelo que você quer fazer

```ramos
Preciso de...
Site público com imagens e usuários espalhados -> Front Door
Aplicação interna, só para a rede da empresa -> Application Gateway privado
Repartir conexões de um banco ou servidor de jogo -> Load Balancer
Levar usuários de um protocolo próprio à região viva -> Traffic Manager
Limite por cliente, chaves e versões de API -> API Management
Entrada de um cluster Kubernetes -> Gateway API no AKS
```

## Combinações comuns

| Desenho | Para |
| --- | --- |
| Front Door → App Service | Site ou API comum |
| Front Door Premium → Private Link → Container Apps | O mesmo, sem nada público na origem |
| Front Door → Application Gateway → VMs | Regras finas dentro da região |
| Front Door → API Management → serviços | APIs para parceiros |

> [!atencao] Dois WAFs em sequência
>
> Colocar WAF no Front Door **e** no Application Gateway parece mais seguro, mas dobra o custo e os falsos positivos. Escolha um, em geral o da borda, e **feche** o caminho direto ao outro.

> [!sim] Já vem embutido
>
> App Service, Container Apps e Functions **têm balanceador próprio**. Para um site em uma região só, talvez você não precise de nenhum dos quatro.
