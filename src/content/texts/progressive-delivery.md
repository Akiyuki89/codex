## Definição

> [!definicao]
>
> **Progressive Delivery** é liberar uma mudança **aos poucos**, medindo o efeito em cada etapa. Se algo piora, a mudança volta antes de atingir todos.

## Como funciona

- **Canary:** uma pequena parte das pessoas usa a versão nova primeiro.
- **Blue-green:** duas versões prontas, e o tráfego muda de uma para a outra.
- **Feature flag:** a funcionalidade é liberada por grupo de pessoas.

## Exemplo

A versão nova recebe 5% dos acessos. Os erros sobem de 0,1% para 2%, e o sistema volta sozinho para a anterior. Os outros 95% nem percebem.

## Quando usar

> [!sim] Use quando
>
> Uma falha em produção custa caro e há monitoramento confiável.

> [!nao] Erro comum
>
> Liberar aos poucos sem olhar as métricas. A falha só chega mais devagar.
