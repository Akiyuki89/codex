> [!definicao]
>
> O **App Platform** é uma plataforma que **recebe o seu código** e o coloca no ar. Ela constrói, publica, dá endereço com HTTPS, reinicia o que cai e troca de versão sem derrubar o site. O nome desse tipo de serviço é **PaaS** (*Platform as a Service*).

> [!analogia] O restaurante e a cozinha pronta
>
> Com um [Droplet](/conceitos/droplets), você aluga um salão vazio e compra fogão, exaustor e extintor. No App Platform, a **cozinha já existe**, com fiscal, gás e limpeza. Você chega com a **receita** e cozinha. Em troca, o fogão é o da casa: não dá para mudar a parede de lugar.

```animacao
cozinha-pronta-digitalocean
```

## O caminho do código

**Do push ao ar**

```fluxo
Você envia o código para o GitHub
A plataforma baixa o código e descobre a linguagem
Constrói uma imagem de contêiner
Liga a versão nova ao lado da velha
Testa a saúde da nova
Passa as visitas para ela e desliga a velha
```

## O que vem pronto

- Endereço em `ondigitalocean.app`, com HTTPS, e depois o seu domínio
- CDN e proteção contra ataques de volume
- Publicação automática a cada push
- Volta para uma das dez últimas versões que deram certo
- Registros, gráficos e alertas

## Quanto custa

Por contêiner, ao mês, em 27/12/2026:

| Plano | Processador | Memória | Preço |
| --- | --- | --- | --- |
| `apps-s-1vcpu-0.5gb` | 1 compartilhado | 512 MiB | US$ 5 |
| `apps-s-1vcpu-1gb` | 1 compartilhado | 1 GiB | US$ 12 |
| `apps-s-1vcpu-2gb` | 1 compartilhado | 2 GiB | US$ 25 |
| `apps-s-2vcpu-4gb` | 2 compartilhados | 4 GiB | US$ 50 |
| `apps-d-1vcpu-0.5gb` | 1 dedicado | 512 MiB | US$ 29 |

A cobrança é por segundo. Site estático é gratuito em até **três apps** e custa US$ 3 por app depois disso. A saída a mais custa US$ 0,02 por GiB.

## App Platform ou Droplet?

| Pergunta | App Platform | Droplet |
| --- | --- | --- |
| Quem atualiza o sistema? | DigitalOcean | Você |
| Posso instalar qualquer programa? | Só o que roda em contêiner | Sim |
| Tem SSH? | Não; há um console | Sim |
| Tem disco permanente? | Não | Sim |
| Três sites pequenos no mesmo lugar | Paga por serviço | Um Droplet só dá conta |

## Quando não serve

- Programa que grava em disco e espera encontrar depois.
- Protocolo que não é HTTP recebido da internet, como servidor de jogo.
- Sistema que exige a certificação PCI DSS: a documentação diz que o App Platform não a tem.
- Necessidade de controlar rede e sistema em detalhe. Aí é [Droplet](/conceitos/droplets) ou [DOKS](/conceitos/doks).

> [!sim] Boa primeira escolha
>
> Site, API ou painel em uma linguagem comum, com uma pessoa ou um time pequeno cuidando. O tempo que você não gasta com servidor vale mais que a diferença de preço.

> [!nao] Salvar upload no disco do app
>
> O disco local tem no máximo 4 GiB e volta ao zero em cada publicação. Foto e PDF vão para o [Spaces](/conceitos/spaces); dado vai para o banco.

> [!atencao] Só arquitetura AMD64
>
> Imagem criada em um Mac com chip Apple sai em ARM e falha aqui. Construa com `docker build --platform linux/amd64`, ou deixe a plataforma construir.
