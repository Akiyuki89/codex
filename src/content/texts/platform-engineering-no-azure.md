> [!definicao]
>
> **Platform engineering** é criar uma **plataforma interna** em que os times conseguem sozinhos o que precisam: ambiente, banco, pipeline. Tudo já seguro e no padrão da empresa.

> [!analogia] Trilha marcada no parque
>
> Você **pode** abrir caminho no mato. Mas a trilha tem placa, ponte e corrimão. Quase todo mundo vai por ela, porque **é mais fácil**. Quem precisa ir a outro lugar ainda pode.

```animacao
trilha-marcada
```

A ideia geral está em [platform engineering](/conceitos/platform-engineering). Aqui, as peças do Azure.

## Antes e depois

| Pedido | Sem plataforma | Com plataforma |
| --- | --- | --- |
| Serviço novo | 3 chamados, 2 semanas | Um formulário, 20 minutos |
| Banco | Falar com o DBA | Uma linha em um arquivo |
| Segurança | Uma lista para lembrar | Já veio |

## As peças

| Camada | No Azure |
| --- | --- |
| Porta de entrada | Portal próprio (Backstage), GitHub ou a CLI |
| Modelos | [Módulos](/conceitos/modulos-e-providers-terraform-no-azure) e repositórios-modelo |
| Entrega | [GitHub Actions](/conceitos/github-actions-no-azure) ou Azure Pipelines |
| Execução | [Container Apps](/conceitos/azure-container-apps) ou [AKS Automatic](/conceitos/aks) |
| Trilhos | [Azure Policy](/conceitos/azure-policy) e [landing zones](/conceitos/azure-landing-zones) |

O **azd** (*Azure Developer CLI*) ajuda aqui: um modelo com código, infraestrutura e pipeline, que sobe com um comando.

```bash
azd init --template todo-nodejs-mongo-aca
azd up
```

## O pedido vira um arquivo

```yaml servico.yaml
nome: cupons
dono: time-ofertas
tipo: api
exposicao: interna
banco: postgres-pequeno
```

Um pipeline lê isso, chama os módulos certos e devolve repositório, endereço, painel e alerta. O time **não precisa saber** o que é uma sub-rede delegada.

## Começar

```fluxo
Acompanhar um time por um dia
Escolher a maior espera
Resolver só ela, para esse time
Medir e mostrar
Repetir com a próxima
```

| Meça | Bom sinal |
| --- | --- |
| Da ideia ao primeiro deploy | Horas, e não semanas |
| Quantos usam sem ser obrigados | Cresce sozinho |
| Chamados para a infraestrutura | Caem |

> [!nao] O portal vazio
>
> Muita plataforma começa pela tela bonita. Seis meses depois, ela é uma lista de links. Comece pelo **caminho que funciona**, mesmo que a entrada seja um arquivo YAML.

> [!sim] A saída de emergência
>
> Sempre deixe um jeito de fugir do padrão, com registro. Quando três times fogem pelo mesmo motivo, você descobriu o **próximo recurso** da plataforma.
