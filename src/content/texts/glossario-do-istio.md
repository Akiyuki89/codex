> [!definicao]
>
> Esta página traduz os termos do Istio **em uma frase**. Use a busca do navegador (Ctrl+F) e siga o link para a explicação completa.

## As peças

| Palavra | Em uma frase |
| --- | --- |
| **Service mesh** | Uma camada de proxies que cuida da conversa entre os serviços. Veja [o que é](/conceitos/o-que-e-um-service-mesh) |
| **Istiod** | O programa central: lê as regras, emite certificados e avisa os proxies |
| **Plano de controle** (*control plane*) | Quem decide: o istiod |
| **Plano de dados** (*data plane*) | Quem carrega: os proxies |
| **Envoy** | O proxy que lê HTTP, usado em sidecars, gateways e waypoints |
| **Sidecar** | Um Envoy dentro de cada pod |
| **Ambient** | O modo sem sidecar. Veja [modo ambient](/conceitos/modo-ambient) |
| **[ztunnel](/conceitos/ztunnel)** | O proxy de camada 4, um por máquina |
| **[Waypoint](/conceitos/waypoint)** | O proxy de camada 7 do ambient, um por grupo de serviços |
| **Agente CNI** | Quem ajusta a rede dos pods para o tráfego passar pelo proxy |
| **Gateway** | Um Envoy na entrada ou na saída do cluster |

## A conversa

| Palavra | Em uma frase |
| --- | --- |
| **Downstream** | Quem está chamando |
| **Upstream** | Quem está sendo chamado |
| **Leste-oeste** | Tráfego entre serviços, dentro do cluster |
| **Norte-sul** | Tráfego que entra ou sai do cluster |
| **L4** | Camada 4: ligações, portas, bytes |
| **L7** | Camada 7: pedidos, caminhos, cabeçalhos |
| **[HBONE](/conceitos/hbone)** | O túnel cifrado do ambient, na porta 15008 |
| **mTLS** | TLS em que os **dois** lados mostram documento |
| **PERMISSIVE** | Aceita com e sem cifra |
| **STRICT** | Só aceita com mTLS |

## Identidade

| Palavra | Em uma frase |
| --- | --- |
| **SPIFFE** | O padrão de nome de serviço: `spiffe://cluster.local/ns/loja/sa/site` |
| **Principal** | Esse mesmo nome, sem o `spiffe://`, como aparece nas regras |
| **Trust domain** | O sobrenome da família: `cluster.local`, por padrão |
| **CA** | Quem assina os certificados: por padrão, o istiod |
| **SDS** | O canal por onde o certificado chega ao proxy |
| **JWT** | O crachá assinado da **pessoa**, e não do serviço |

## As regras

| Palavra | Em uma frase |
| --- | --- |
| **[VirtualService](/conceitos/virtualservice)** | Para onde vai cada pedido |
| **[DestinationRule](/conceitos/destinationrule)** | Como tratar o destino escolhido |
| **Subset** | Apelido para uma versão das cópias |
| **HTTPRoute** | A rota da Gateway API, equivalente moderno do VirtualService |
| **[ServiceEntry](/conceitos/serviceentry)** | Dá nome a um serviço de fora |
| **AuthorizationPolicy** | Quem pode chamar o quê |
| **PeerAuthentication** | Se a cifra é exigida |
| **RequestAuthentication** | Como conferir o JWT |
| **Telemetry** | O que medir, registrar e rastrear |
| **Sidecar** (o recurso) | Que destinos cada proxy precisa conhecer |
| **EnvoyFilter** | Mexer no Envoy por dentro; último recurso |

## Por dentro do Envoy

| Palavra | Em uma frase |
| --- | --- |
| **xDS** | O canal por onde o istiod envia a configuração |
| **Listener** (LDS) | Uma porta em que o proxy escuta |
| **Route** (RDS) | A tabela de caminhos |
| **Cluster** (CDS) | Um destino; não confunda com o cluster do Kubernetes |
| **Endpoint** (EDS) | Uma cópia desse destino, com endereço |
| **Filter** | Uma etapa pela qual o pedido passa |
| **[Response flag](/conceitos/tabela-das-response-flags)** | A sigla que diz por que o proxy respondeu erro |

## Resiliência e versões

| Palavra | Em uma frase |
| --- | --- |
| **Circuit breaker** | Parar de mandar pedidos a quem já não aguenta |
| **Outlier detection** | Pôr para descansar a cópia que erra |
| **Canário** | Versão nova para poucos, com medida |
| **Mirror** | Uma cópia do pedido, com a resposta jogada fora |
| **Locality** | Região, zona e subzona de uma cópia |
| **Revisão** | Um istiod com nome, para conviver com outro |
| **Tag** | Um apelido estável para uma revisão |

> [!atencao] Uma frase de cada vez
>
> Istiod decide, proxies cumprem. Upstream recebe, downstream chama. O resto se resolve com o link ao lado.
