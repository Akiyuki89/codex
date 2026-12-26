> [!definicao]
>
> Use OpenTelemetry quando a pergunta **“onde foi parar o tempo?”** não puder mais ser respondida olhando um arquivo de log só.

> [!analogia] Um pacote ou uma transportadora
>
> Para entregar um bolo ao vizinho, ninguém emite código de rastreio. Para mil pacotes por dia passando por cinco cidades, sem rastreio você só sabe dizer “está a caminho”.

## Vale a pena?

```ramos
Decidir
A requisição passa por vários serviços? -> Sim, comece pelos traces
Há filas ou tarefas em segundo plano? -> Sim, o contexto propagado liga as pontas
É um monólito pequeno? -> Comece pela parte automática
É um script que roda uma vez? -> Um bom log resolve
```

## O que custa

| Custo | De onde vem | Como controlar |
| --- | --- | --- |
| CPU e memória | Criar e agrupar spans | Desligar instrumentação ruidosa |
| Rede | Enviar tudo | Lotes e compressão |
| Armazenamento | Guardar tudo por meses | Amostragem e retenção curta |
| Pessoas | Manter painéis e nomes | Convenções desde o início |

O armazenamento costuma ser o mais caro. Em [Amostragem](/conceitos/amostragem-no-opentelemetry) está a conta.

## Um bom começo

1. Escolha **um fluxo que dói**, como finalizar a compra.
2. Ligue a instrumentação automática nos serviços por onde ele passa.
3. Confirme que o trace atravessa todos.
4. Acrescente dois ou três spans das suas regras de negócio.
5. Só então leve para o resto.

> [!nao] Instrumentar tudo antes de usar qualquer coisa
>
> Meses depois existem milhões de spans e ninguém abriu a tela. Resolva **um problema real** com telemetria primeiro.
