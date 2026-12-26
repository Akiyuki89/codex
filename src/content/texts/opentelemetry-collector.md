> [!definicao]
>
> O **Collector** é um programa que recebe telemetria, trata no caminho e envia para um ou mais destinos. É o coração da coleta em produção.

> [!analogia] A central de triagem
>
> Sem ela, cada loja precisa conhecer o endereço, o horário e a senha de cada transportadora.
>
> Com ela, a loja entrega **tudo em um lugar só**. Se amanhã a transportadora mudar, só a central fica sabendo.

```animacao
central-de-triagem
```

## Por que não mandar direto?

Direto funciona, e é ótimo para estudar. O Collector compensa quando aparecem estas necessidades:

| Necessidade | Sem Collector | Com Collector |
| --- | --- | --- |
| Trocar de backend | Publicar todos os serviços | Mudar um arquivo |
| Senha do backend | Em cada aplicação | Em um lugar |
| Backend fora do ar | Memória da aplicação enche | A fila fica no Collector |
| Remover dado sensível | Em cada código | Em um processor |
| Enviar para dois lugares | Dois exporters em cada app | Uma lista com dois nomes |

## Três sabores

| Distribuição | Conteúdo |
| --- | --- |
| **core** (`otelcol`) | O mínimo |
| **contrib** (`otelcol-contrib`) | Quase tudo o que a comunidade mantém |
| **k8s** (`otelcol-k8s`) | O necessário para Kubernetes |

Comece pela **contrib**. Quando souber quais componentes usa, monte uma versão só com eles usando o **OpenTelemetry Collector Builder**. Menos peças, menos falhas de segurança para acompanhar.

> [!atencao] O que ele não é
>
> Não é banco de dados: guarda só o que está esperando para sair. Também **não é uma fila de eventos do negócio**, porque descarta dados quando a memória aperta. Um pedido de compra nunca deve depender dele.
