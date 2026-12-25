> [!analogia] O ar-condicionado
>
> Você não manda "ligue o compressor por 4 minutos". Você marca **22 graus**. O aparelho mede, compara e age, o dia todo. O Kubernetes é um termostato de aplicações.

```animacao
termostato
```

## Imperativo e declarativo

> [!nao] Imperativo: os passos
>
> "Suba um container. Agora outro. Se cair, suba de novo."

> [!sim] Declarativo: o resultado
>
> "Quero 3 cópias da versão 1.4."

```yaml
spec:
  replicas: 3      # o que você pediu
status:
  readyReplicas: 2 # o que existe agora
```

A diferença entre os dois é o trabalho a fazer.

## O loop

```fluxo
Observar o que existe
Comparar com o que foi pedido
Agir sobre a diferença
Começar de novo
```

Quem roda esse loop é um **controller**. Há um para cada tipo de objeto.

> [!atencao] Não é instantâneo
>
> O Kubernetes **converge** para o pedido. No meio do caminho, é normal ver 2 de 3. Se ele não consegue chegar, por falta de máquina ou imagem errada, continua tentando e registra o motivo.

> [!dominio]
>
> Apagou um pod e ele voltou? Não é teimosia. Você mudou a realidade, e não o pedido.
