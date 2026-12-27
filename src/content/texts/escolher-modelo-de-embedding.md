> [!definicao]
>
> Um **modelo de embedding** transforma um texto em um **vetor**, uma lista de números. Textos de sentido parecido ficam com vetores próximos. Escolher um modelo é escolher **o que “parecido” quer dizer** na sua busca.

> [!analogia] Contratar um intérprete
>
> Antes de perguntar se ele é “o melhor do mundo”, você pergunta: fala **português**? Entende de **medicina** ou só de turismo? Aguenta uma palestra longa, ou esquece o começo? Quanto **cobra** e quando pode começar? O campeão mundial de tradução do finlandês não ajuda na sua reunião.

```animacao
contratar-interprete-ml
```

## Domínio e idiomas

Procure na ficha do modelo a lista de **idiomas** e o tipo de texto do treino. Um modelo só de inglês até devolve números para uma frase em português. Eles só não servem para muita coisa.

**Domínio** é o assunto. Um modelo treinado com perguntas da web conhece “reembolso” e nunca viu “E-417” nem o nome do seu produto. Por isso os testes precisam das **suas** palavras.

Existem rankings públicos, como o MTEB. Use para montar uma lista de três ou quatro candidatos. Eles não conhecem os seus documentos.

## O limite de entrada

Todo modelo lê até um certo número de [tokens](/conceitos/tokenizacao-de-texto). O resto é jogado fora. Vamos ver isso acontecer com dois modelos multilíngues pequenos, carregados pelo [`vetores.py`](/conceitos/codificar-textos-em-lote). Os dois textos abaixo só diferem **no final**:

```py limite.py
from vetores import Codificador, MODELOS

rotina = "O balcão atende por ordem de chegada e anota tudo no sistema da loja. " * 12
a = rotina + "A troca é proibida para cartas autografadas."
b = rotina + "O estacionamento fecha às dez da noite."

for nome in ("minilm", "e5"):
    codificar = Codificador(nome)
    va, vb = codificar([a, b])
    codificar.tok.no_truncation()
    codificar.tok.no_padding()
    print(
        f"{nome:<7} limite {MODELOS[nome][3]:>3} | o texto tem {len(codificar.tok.encode(a).ids)} tokens"
        f" | semelhança entre A e B: {va @ vb:.4f}"
    )
```

```text
minilm  limite 128 | o texto tem 231 tokens | semelhança entre A e B: 1.0000
e5      limite 512 | o texto tem 231 tokens | semelhança entre A e B: 0.9825
```

Para o `minilm`, os dois textos são **o mesmo**: a frase final ficou depois do corte. Ninguém avisa. Em geral, deixe folga de uns 10% entre o maior pedaço e o limite.

## Dimensão e memória

A **dimensão** é o tamanho da lista. Cada número comum ocupa 4 bytes. A conta cabe numa linha:

```text
memória = trechos × dimensão × 4 bytes
```

```py memoria.py
for trechos in (10_000, 1_000_000):
    for dim in (384, 1024, 3072):
        mb = trechos * dim * 4 / 1_000_000
        print(f"{trechos:>9} trechos × {dim:>4} dimensões = {mb:>8.0f} MB")
```

```text
    10000 trechos ×  384 dimensões =       15 MB
    10000 trechos × 1024 dimensões =       41 MB
    10000 trechos × 3072 dimensões =      123 MB
  1000000 trechos ×  384 dimensões =     1536 MB
  1000000 trechos × 1024 dimensões =     4096 MB
  1000000 trechos × 3072 dimensões =    12288 MB
```

Isso é só o vetor. O texto e o [índice](/conceitos/hnsw-e-ivfflat) vêm por cima. Dimensão maior **pode** guardar mais nuances, e cobra em memória, disco e tempo a cada busca. Alguns modelos foram treinados para aceitar o corte da lista (*Matryoshka*): as primeiras posições carregam o principal. Só corte se a ficha disser que pode.

## Latência e licença

**Latência** é a espera. Ela pesa em dois momentos diferentes: codificar o acervo, que acontece uma vez, e codificar **cada pergunta**, com alguém esperando.

A **licença** diz o que você pode fazer. Leia antes de testar, porque “aberto” nem sempre inclui uso comercial. Os dois modelos desta trilha:

| | `multilingual-e5-small` | `paraphrase-multilingual-MiniLM-L12-v2` |
| --- | --- | --- |
| Licença | MIT | Apache 2.0 |
| Dimensão | 384 | 384 |
| Limite na ficha | 512 tokens | 128 tokens |
| Pede prefixo | Sim | Não |
| Treino voltado para | Pergunta e passagem | Frases de mesmo sentido |

A última linha conta mais do que parece. Frase com frase e **pergunta com resposta** são tarefas diferentes.

## A ficha de escolha

- [ ] Fala o idioma do acervo **e** o das perguntas
- [ ] O maior trecho cabe no limite, com folga
- [ ] A memória do índice cabe na máquina, com o acervo do ano que vem
- [ ] A licença permite o seu uso
- [ ] Roda onde os dados podem ficar
- [ ] Ganhou no **seu** conjunto de perguntas

> [!nao] Escolher pelo primeiro lugar do ranking
>
> A diferença entre o 1º e o 10º costuma ser de poucos pontos, em textos que não são os seus. A diferença de custo pode ser de dez vezes.

> [!atencao] Modelo por serviço também muda
>
> Quando o modelo mora na API de alguém, os documentos saem da sua casa, e um dia aquela versão é aposentada. Nesse dia, **todos** os vetores precisam ser refeitos. Guarde os textos e planeje a [troca](/conceitos/trocar-o-modelo-de-embedding).
