> [!definicao]
>
> O **texto alternativo**, no atributo `alt`, substitui a imagem para quem **não pode vê-la**: quem usa leitor de tela, quem está com a internet ruim e os buscadores.

Se a imagem não carrega, o `alt` aparece no lugar:

```html-vivo
<!-- O endereço está quebrado de propósito -->
<img src="data:," alt="Gato preto deitado ao sol">
```

## O que escrever

Imagine que você está lendo a página ao telefone para alguém. O que diria ao chegar na imagem?

> [!nao] Não ajuda
>
> - `alt="imagem"`
> - `alt="foto-final-2.jpg"`
> - `alt="gato, gatos, comprar gato, pet shop"`

> [!sim] Diz o que importa
>
> - `alt="Gato preto deitado ao sol"`
> - `alt="Vendas subiram de 10 para 25 mil em 2026"`

Não comece com “imagem de”: o leitor de tela já avisa que é uma imagem.

## O texto depende do papel da imagem

| A imagem… | O `alt` deve… | Exemplo |
| --- | --- | --- |
| informa | dizer a informação | “Mapa: a loja fica ao lado do metrô” |
| está dentro de um link | dizer o destino | “Página inicial” |
| contém texto | repetir o texto | “50% de desconto” |
| é um gráfico | dar a conclusão | “Vendas dobraram no segundo semestre” |
| só decora | ficar vazio | `alt=""` |

## Vazio não é o mesmo que ausente

- **`alt=""`:** diz “pode ignorar”. O leitor de tela pula a imagem.
- **Sem `alt`:** é um erro. O leitor de tela pode ler o nome do arquivo: “I-M-G, traço, 2, 0, 3, 4, ponto, J-P-G”.

> [!atencao] alt e title são coisas diferentes
>
> O `title` cria uma dica que aparece com o mouse. Ele não substitui o `alt`, e na maioria das vezes é dispensável.
