> [!analogia] Os intérpretes
>
> Cada serviço ganha um **intérprete** ao lado. Eles confirmam quem é o outro, falam em código para ninguém entender no corredor, anotam quanto demorou e, se a ligação cair, **ligam de novo**. Os serviços só conversam.

```animacao
interpretes-da-malha
```

## O que ela dá

| | Sem a malha | Com a malha |
| --- | --- | --- |
| **Criptografia interna** | Cada time implementa | Automática (mTLS) |
| **Quem fala com quem** | Por IP e porta | Por **identidade** do serviço |
| **Medição** | Cada linguagem de um jeito | Igual para todos |
| **Nova tentativa, prazo, canary** | No código | Em YAML |

## Sidecar ou ambient

- **Sidecar:** um proxy em cada pod. Completo, e custa memória multiplicada por pod.
- **Ambient, do Istio:** um proxy por máquina cuida da criptografia. Regras de HTTP ficam em um proxy à parte, só para quem precisa.

## Você precisa?

- **Provavelmente sim:** dezenas de serviços, várias linguagens, exigência de criptografia interna.
- **Provavelmente não:** 5 serviços. [NetworkPolicy](/conceitos/networkpolicy), uma boa biblioteca de HTTP e um [Gateway](/conceitos/gateway-api) resolvem.

> [!dominio]
>
> A malha não conserta uma arquitetura confusa. Ela só mostra a confusão **com gráficos muito bonitos**.

> [!atencao] Mais uma peça no caminho de tudo
>
> Se ela falha, todos os serviços falham. Precisa de alguém que saiba operar e atualizar.
