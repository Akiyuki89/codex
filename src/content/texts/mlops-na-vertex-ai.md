> [!definicao]
>
> **MLOps** é cuidar de um modelo próprio como se cuida de software: versão, teste, publicação aos poucos e vigilância. Com uma diferença: ele pode piorar **sem ninguém mudar o código**.

> [!analogia] O pão, e não a mesa
>
> Uma mesa pronta fica pronta. **Pão** envelhece. A padaria boa não faz um pão perfeito: ela tem uma **receita que se repete** toda madrugada, alguém que **prova** antes de vender, e tira da prateleira o de ontem.

```animacao
pao-de-ontem
```

## O ciclo

**Do dado à vigilância**

```fluxo
Separar os dados, por data
Treinar com o código versionado
Comparar com o modelo atual
Registrar a versão, se for melhor
Publicar para 10% e observar
Vigiar os dados que chegam
```

## Um pipeline

Cada passo é uma função que roda em um contêiner. A decisão "é melhor que o atual?" fica **dentro** dele:

```py treino.py
from kfp import compiler, dsl

IMAGEM = "southamerica-east1-docker.pkg.dev/loja-prod/imagens/treino:1.4.0"


@dsl.component(base_image=IMAGEM)
def treinar(ate: str, modelo: dsl.Output[dsl.Model]) -> float:
    from loja_treino import carregar, treinar_modelo  # o seu pacote

    dados = carregar(ate=ate)
    resultado = treinar_modelo(dados)
    resultado.salvar(modelo.path)
    return resultado.acerto


@dsl.component(base_image=IMAGEM)
def acerto_do_atual(ate: str) -> float:
    from loja_treino import avaliar_producao

    return avaliar_producao(ate=ate)


@dsl.component(base_image=IMAGEM)
def registrar(modelo: dsl.Input[dsl.Model]) -> None:
    from loja_treino import enviar_ao_registro

    enviar_ao_registro(modelo.uri)


@dsl.pipeline(name="vai-embora")
def fluxo(ate: str):
    novo = treinar(ate=ate).set_cpu_limit("8").set_memory_limit("32G")
    atual = acerto_do_atual(ate=ate)
    with dsl.If(novo.outputs["Output"] > atual.output, name="melhorou"):
        registrar(modelo=novo.outputs["modelo"])


if __name__ == "__main__":
    compiler.Compiler().compile(fluxo, "treino.yaml")
```

O arquivo `treino.yaml` roda no **Vertex AI Pipelines**, sem cluster para cuidar, e pode ser agendado.

## Publicar

| Jeito | Quando |
| --- | --- |
| **Lote** | A previsão pode ser feita de madrugada. Mais barato e mais simples |
| **Endpoint** | Precisa responder na hora |
| **Dentro do BigQuery** | Os dados e quem usa já estão lá |

Um endpoint aceita duas versões e divide o tráfego: 90 para a antiga, 10 para a nova. Se a nova for pior, volta-se em um comando.

> [!atencao] Mínimo de uma máquina
>
> O endpoint tradicional fica com ao menos uma ligada, dia e noite. Se as previsões podem ser calculadas de madrugada e guardadas em uma tabela, a conta cai muito.

## A vigilância

| Sinal | Exemplo |
| --- | --- |
| **Deriva** | A idade média dos clientes subiu dez anos desde o treino |
| **Diferença entre treino e uso** | No treino, preço em reais. Na produção, em centavos |
| **Resultado** | Dos que ele disse que iriam embora, quantos foram? |

O terceiro é o que importa e o que mais demora: só se sabe meses depois. Os dois primeiros avisam antes.

## GPU ou TPU

- **CPU** resolve modelos de tabela, como árvores.
- **GPU** é o padrão para redes neurais.
- **TPU** é o chip do próprio Google, bom para treinos grandes, em código preparado para ele.

> [!nao] Pôr no treino uma informação do futuro
>
> "Data do cancelamento" entre as colunas faz o modelo acertar 99%, e na produção ele não vale nada: essa data ainda não existe. Separe treino e teste **por data**, e desconfie de resultado bom demais.

> [!dominio]
>
> Antes de montar tudo isso, compare com uma regra simples: "não compra há 60 dias, então vai embora". Se o modelo ganha dela por um ponto, a regra vence: ela não envelhece, não custa GPU, e qualquer pessoa explica.
