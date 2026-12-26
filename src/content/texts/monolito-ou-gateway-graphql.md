> [!definicao]
>
> Um **servidor único** tem o schema e os resolvers em um lugar. Um **gateway** recebe a consulta e a **divide** entre vários serviços GraphQL.

> [!analogia] Loja ou shopping
>
> Uma loja resolve sozinha, com um caixa. O **shopping** só compensa quando há muitas lojas, com donos diferentes. E ele cobra **condomínio**.

## Os três estágios

| Estágio | Como é | Quando |
| --- | --- | --- |
| **Servidor único** | Um schema, um banco | Quase todo começo |
| **Servidor na frente** | Um schema que chama REST ou gRPC | Já há serviços, mas um time cuida do grafo |
| **[Federation](/conceitos/federation)** | Cada serviço tem uma parte do schema | Vários times mudando o grafo toda semana |

## O que o gateway cobra

- **Mais uma parada** na rede, e às vezes várias em sequência.
- **Um ponto único**: se ele cai, cai tudo.
- **Publicação combinada**: os schemas precisam se encaixar.
- **Investigar é mais difícil**: a lentidão pode estar em qualquer serviço.

```ramos
Quantos times mudam o schema?
Um -> Servidor único
Um, mas com serviços prontos -> Servidor na frente, chamando REST ou gRPC
Vários, um esperando o outro -> Federation
```

> [!atencao] Gateway não deixa mais rápido
>
> Ele resolve a fila de **pessoas** esperando para mexer no mesmo repositório. Se a dor é desempenho, comece pelo [N+1](/conceitos/problema-n-mais-1) e pelos índices.
