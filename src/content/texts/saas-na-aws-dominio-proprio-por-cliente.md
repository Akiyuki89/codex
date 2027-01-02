> [!definicao]
>
> O mercado A quer que os clientes dele entrem em `pedidos.mercadoa.example`, sem ver o nome do seu produto. Para isso, o domínio **dele** precisa chegar no **seu** sistema, com um certificado que o navegador aceite.

> [!analogia] As placas na fachada
>
> O prédio tem uma portaria só. Cada empresa põe a **própria placa** na rua, com uma seta para lá. O porteiro olha de qual placa a pessoa veio e já sabe o andar. O prédio não precisa de duzentas portarias. Precisa de uma **lista de placas**, e de conferir que a placa é mesmo de quem diz ser.

```animacao
placas-na-fachada-aws
```

## O problema em números

Uma distribuição comum do CloudFront tem um certificado, e cada certificado tem um limite de nomes. Com duzentos clientes, alguém viveria trocando certificado. Criar duzentas distribuições iguais daria duzentas configurações para manter.

O CloudFront tem um formato feito para isso:

| Peça | O que guarda | Quantas |
|---|---|---|
| **Distribuição multi-inquilino** | o molde: origem, cache, segurança | uma |
| **Inquilino da distribuição** | o domínio, o certificado e os valores daquele cliente | uma por cliente |
| **Grupo de conexão** | o endereço para onde os clientes apontam | um |

O limite inicial é de 10 mil inquilinos por molde, e pode ser aumentado.

## O molde

```hcl dominios.tf
# o molde: o que vale para todas as empresas
resource "aws_cloudfront_multitenant_distribution" "molde" {
  comment = "quitanda-saas"
  enabled = true

  origin {
    id          = "api"
    domain_name = var.balanceador
    origin_path = "/e/{{empresa}}" # cada cliente preenche o seu
    vpc_origin_config { vpc_origin_id = aws_cloudfront_vpc_origin.api.id }
  }

  # … o que guardar e a lista de domínios
}
```

O `{{empresa}}` é uma lacuna. Cada cliente preenche a sua, e o pedido chega à API como `/e/mercado-a/…`. Assim, a API não precisa descobrir a empresa pelo domínio: a borda já disse.

```hcl a lacuna é declarada aqui
  tenant_config {
    parameter_definition {
      name = "empresa"
      definition {
        string_schema {
          required = true
          comment  = "apelido da empresa"
        }
      }
    }
  }
```

## A ordem das coisas

**Ligar o domínio de um cliente**

```fluxo
1. O cliente pede | digita pedidos.mercadoa.example na tela de configurações
2. Mostramos o destino | "crie um CNAME apontando para este endereço"
3. Ele cria no DNS | só quem manda no domínio consegue fazer isso
4. Conferimos | uma função consulta o DNS a cada poucos minutos
5. Criamos o inquilino | o CloudFront pede e renova o certificado
6. Testamos e avisamos | "seu endereço está no ar"
```

O passo 3 é a **prova de posse**. Sem ela, qualquer pessoa cadastraria o domínio de outra empresa.

## Criar o inquilino

```py dominio.py
def ligar_dominio(empresa, apelido, dominio, molde, entrada):
    """A empresa já criou o CNAME apontando para `entrada`, o endereço do grupo de conexão."""
    dominio = dominio.lower().strip(".")
    if not re.fullmatch(r"(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}", dominio) or dominio.endswith(NOSSO):
        raise ValueError("domínio não aceito")
    return cf.create_distribution_tenant(
        DistributionId=molde,
        ConnectionGroupId=entrada,
        Name=f"emp-{empresa}",
        Domains=[{"Domain": dominio}],
        Parameters=[{"Name": "empresa", "Value": apelido}],
        ManagedCertificateRequest={"ValidationTokenHost": "cloudfront", "PrimaryDomainName": dominio},
        Enabled=True,
    )
```

- a expressão recusa o que não tem cara de domínio, e também o **seu próprio** endereço: ninguém pode registrar `admin.app.quitanda.example`;
- `Parameters` preenche a lacuna do molde;
- `ManagedCertificateRequest` entrega o certificado ao CloudFront, que o valida pelo caminho já apontado.

```text conferido com a definição oficial da API
loja.mercado-a.example   → formato aceito, InProgress
outro.app.quitanda.example→ domínio não aceito
mercado a.example         → domínio não aceito
localhost                 → domínio não aceito
```

## Quando não funciona

| O que aparece | Causa comum |
|---|---|
| Certificado parado em "pendente" | o CNAME não foi criado, ou uma regra CAA do domínio não permite a Amazon |
| Erro de certificado no navegador | o inquilino ainda está sendo espalhado, ou o domínio tem `www` e só o outro foi cadastrado |
| Funciona sem `www`, não com | são dois nomes: cadastre os dois |
| O cliente quer `mercadoa.example`, sem nada na frente | muitos provedores não aceitam CNAME na raiz; ofereça um subdomínio |

## O cliente foi embora

Ele cancelou, mas o CNAME continua apontando para você. Desative o inquilino no mesmo dia do cancelamento e mantenha o domínio em uma lista de espera. O inverso também importa: peça que ele **remova o apontamento**. Um DNS que aponta para um serviço sem dono pode ser reivindicado por outra pessoa.

## O que foi testado

O Terraform planeja o molde, e a chamada passou na definição oficial da API. Nenhum CloudFront foi criado, e nenhum certificado foi emitido. O CloudFront cobra por inquilino ativo: confira o valor na página de preços antes de fechar o seu plano.

A seguir, [planos, limites e cobrança](/conceitos/saas-na-aws-planos-limites-e-cobranca).

> [!atencao] Cookies não atravessam domínios
>
> O login feito em `app.quitanda.example` não vale em `pedidos.mercadoa.example`. Planeje o login em cada domínio, e cadastre cada endereço de volta no Cognito. Se a lista crescer demais, use um único endereço de login, que devolve um código de uso único ao domínio do cliente.
