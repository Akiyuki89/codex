> [!definicao]
>
> Um **balanceador de carga** recebe as conexões em um endereço só e as distribui entre várias máquinas ou serviços, pulando os que não estão bem.

> [!analogia] O funcionário da fila única
>
> No banco, uma pessoa na entrada diz "caixa 3, por favor". Ela sabe quais caixas estão **abertos** e quais estão **livres**. Se o caixa 2 passa mal, ela para de mandar gente para lá, e a fila nem percebe.

```animacao
fila-unica-gcp
```

## As três perguntas

```ramos
1. O que passa por ele?
HTTP, HTTPS ou gRPC -> Application Load Balancer
Outro protocolo TCP, e o balanceador pode ficar no meio -> Network Load Balancer com proxy
UDP, ou preciso do IP original do cliente -> Network Load Balancer passthrough
```

```ramos
2. De onde vem o tráfego?
Da internet -> Externo
De dentro da minha rede -> Interno
```

```ramos
3. Quem usa está onde?
No mundo todo, ou quero CDN e proteção na borda -> Global
Só no Brasil, e os dados não podem sair da região -> Regional
```

## O mapa

| Balanceador | Camada | Alcance | Uso típico |
| --- | --- | --- | --- |
| **Application externo global** | HTTP | Global | Site e API públicos |
| **Application externo regional** | HTTP | Uma região | Exigência de tráfego local |
| **Application interno** | HTTP | Região ou várias | Microsserviços |
| **Proxy de rede** | TCP | Global ou regional | Protocolo próprio em TCP |
| **Passthrough externo** | TCP e UDP | Regional | Jogos, VoIP, DNS |
| **Passthrough interno** | TCP e UDP | Regional | Banco próprio, firewall de terceiros |

> [!atencao] Fuja da palavra clássico
>
> O "Classic Application Load Balancer" e o "Classic Proxy" ainda funcionam, com menos recursos. No Terraform, a diferença é uma linha: `load_balancing_scheme = "EXTERNAL_MANAGED"` é o novo, e `"EXTERNAL"` é o antigo. O antigo é o **valor padrão**.

## O que faz o global ser diferente

O endereço do balanceador global é **anycast**: o mesmo IP é anunciado em dezenas de pontos do planeta. Quem acessa de Recife entra no ponto mais próximo e segue pela rede do Google até a região que está saudável.

- **Um IP só** para o mundo inteiro. Nada de DNS por país.
- **A criptografia termina perto do usuário**, e a página abre mais rápido.
- **Se uma região cai**, o tráfego vai para outra, sem mudar o DNS.

> [!dominio]
>
> Ele não é uma máquina nem um grupo de máquinas que você dimensiona. É a mesma camada que atende a Busca e o YouTube. Por isso não existe "aquecer o balanceador" antes de uma promoção.

## O nível de rede

| Nível | Caminho | Preço de saída |
| --- | --- | --- |
| **Premium** (padrão) | Entra na rede do Google perto do usuário | Maior |
| **Standard** | Vai pela internet comum até a região | Menor |

O balanceador global exige o Premium.

> [!nao] Um balanceador por serviço
>
> Um Application Load Balancer atende dezenas de serviços, separando por domínio e caminho. Um para cada multiplica a conta e os certificados.
