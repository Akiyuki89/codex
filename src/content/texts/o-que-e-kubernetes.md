> [!definicao]
>
> **Kubernetes** é um **orquestrador de containers**: ele decide em que máquina cada um roda, repõe os que caem e ajusta a quantidade.

> [!analogia] O maestro e a orquestra
>
> Cada serviço é um músico. Sem maestro, você corre pelo palco: aponta a cadeira de cada um e procura substituto quando alguém passa mal. Com maestro, você entrega a **partitura** ("quero 3 violinos, sempre tocando") e ele cuida do resto.

```animacao
maestro-repoe
```

## As palavras da orquestra

| No Kubernetes | Na orquestra | O que é |
| --- | --- | --- |
| **Container** | O músico | Sua aplicação empacotada |
| **Pod** | A estante com o músico | A menor unidade que o Kubernetes cria |
| **Node** | A cadeira no palco | Uma máquina do cluster |
| **Cluster** | O palco inteiro | Todas as máquinas juntas |
| **Control plane** | O maestro | Quem toma as decisões |
| **Deployment** | A linha da partitura | "Mantenha 3 violinos tocando" |
| **Service** | O chefe de naipe | Você chama por ele, e ele escolhe um músico |

## O que ele faz por você

- **Autocorreção:** caiu um container, sobe outro.
- **Agendamento:** escolhe a máquina que tem espaço.
- **Escala:** aumenta e diminui as cópias.
- **Rede:** dá um endereço fixo a cópias que vão e vêm.
- **Atualização gradual:** troca a versão sem derrubar tudo.

## O que ele não faz

- Não constrói a imagem.
- Não corrige uma aplicação que trava.
- Não transforma um banco comum em um banco à prova de falhas.
- Não garante "zero queda" se você não disser como saber que a aplicação está pronta.

> [!dominio]
>
> O maestro mantém a orquestra tocando. Se a música é ruim, ele toca a música ruim com muita disciplina.
