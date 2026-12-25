> [!definicao]
>
> Um **container** é um processo isolado, criado a partir de uma **imagem** que leva a aplicação e tudo de que ela precisa para rodar.

> [!analogia]
>
> Antes do container de navio, cada carga era embarcada de um jeito. Depois dele, o guindaste não quer mais saber se dentro tem café ou televisão: a caixa é sempre igual. O Docker faz isso com software.

```animacao
uma-imagem-tres-lugares
```

## O problema

"Na minha máquina funciona" quase sempre é diferença de ambiente: outra versão do Node, uma biblioteca do sistema que falta, uma configuração que só existe em um lugar.

O container leva o ambiente **junto** com o código.

## As quatro palavras que você vai usar

```fluxo
Dockerfile: a receita
Imagem: o pacote pronto, que não muda
Registry: onde o pacote fica guardado
Container: o pacote em execução
```

> [!dominio]
>
> **Imagem é artefato. Container é um processo executando com isolamento.**

De uma imagem saem quantos containers você quiser, como objetos de uma classe.

## Antes e depois

- **Servidor físico:** uma máquina para tudo. Uma aplicação atrapalha a outra.
- **Máquina virtual:** divide o hardware. Cada uma leva um sistema operacional inteiro.
- **Container:** divide o **sistema operacional**. Cada um leva só a aplicação e as dependências.

```diagrama
conteineres
```

## O que você ganha

- **Portabilidade:** a mesma imagem roda no seu notebook, no CI e na nuvem.
- **Imutabilidade:** para mudar, você cria uma imagem nova. Ninguém conserta à mão em produção.
- **Densidade:** cabem muitos containers onde caberiam poucas máquinas virtuais.
- **Descarte fácil:** subir um PostgreSQL para testar e apagar depois leva dois comandos.

> [!atencao] Container não resolve tudo
>
> Ele não corrige código ruim, não faz backup, não escala sozinho e não é uma barreira de segurança tão forte quanto uma máquina virtual. E uma imagem para `amd64` não roda direto em um processador `arm64`.
