> [!definicao]
>
> Um RAG **multimodal** busca em mais do que texto corrido: **imagens**, **tabelas** e a **posição** das coisas na página. A pergunta continua em palavras. A resposta pode estar num desenho.

> [!analogia] O manual do guarda-roupa desmontado
>
> O texto diz: “encaixe a peça F como na figura 7”. Quem copiou só o **texto** do manual ficou sem a figura 7, e o móvel não sai do chão. A tabela de parafusos sem o título das colunas também não ajuda: 8, 40 e 12 de quê? Para montar, você precisa da **página**, e não só das palavras dela.

```animacao
manual-do-movel-ml
```

## Tabelas e layouts

Uma tabela cortada em linhas perde o cabeçalho. Vamos guardar as mesmas linhas de dois jeitos, com duas tabelas parecidas:

```py tabela.py
from vetores import Codificador  # de "codificar textos em lote"

cod = Codificador("e5")
frete = ["Região", "Até 5 kg", "Acima de 5 kg", "Prazo"], [
    ["Norte", "R$ 32", "R$ 58", "9 dias"],
    ["Sul", "R$ 18", "R$ 29", "4 dias"],
]
regras = ["Região", "Pedido mínimo", "Seguro", "Troca"], [
    ["Norte", "R$ 40", "R$ 15", "7 dias"],
    ["Sul", "R$ 30", "R$ 12", "7 dias"],
]
sem, com = [], []
for nome, (colunas, linhas) in (("Frete", frete), ("Regras de venda", regras)):
    for linha in linhas:
        sem.append(" ".join(linha))
        com.append(f"{nome}. " + "; ".join(f"{c}: {v}" for c, v in zip(colunas, linha)))
print(sem[0])
print(com[0])

v_sem, v_com = cod(sem), cod(com)
for pergunta, certa in (
    ("quanto custa o seguro para o Norte?", 2),
    ("quanto pago para enviar 8 kg ao Norte?", 0),
    ("prazo de troca no Norte", 2),
):
    q = cod([pergunta], pergunta=True)[0]
    lugar = [list((-(v @ q)).argsort()).index(certa) + 1 for v in (v_sem, v_com)]
    print(f"{pergunta:<40} sem cabeçalho: {lugar[0]}º | com cabeçalho: {lugar[1]}º")
```

```text
Norte R$ 32 R$ 58 9 dias
Frete. Região: Norte; Até 5 kg: R$ 32; Acima de 5 kg: R$ 58; Prazo: 9 dias
quanto custa o seguro para o Norte?      sem cabeçalho: 1º | com cabeçalho: 1º
quanto pago para enviar 8 kg ao Norte?   sem cabeçalho: 2º | com cabeçalho: 1º
prazo de troca no Norte                  sem cabeçalho: 2º | com cabeçalho: 1º
```

Sem cabeçalho, a linha do frete e a das regras são gêmeas, e a busca chuta. São só três perguntas: é um exemplo do problema, e não uma medida.

E, mesmo quando a busca acerta, quem lê precisa saber que “R$ 58” é o preço **acima de 5 kg**. O [layout](/conceitos/limpeza-de-documentos-para-rag) tem o mesmo problema: em duas colunas, a ordem de leitura faz parte do sentido. Guarde a página e a posição de cada trecho, para poder mostrar o original.

## Busca em imagens

| Caminho | Como | Ponto fraco |
| --- | --- | --- |
| **Legenda** | Um modelo ou uma pessoa descreve a figura, e a busca é no texto | O que a legenda não disse não existe |
| **OCR** | Lê as letras que estão dentro da imagem | Seta, cor e forma se perdem |
| **Vetor da imagem** | Um [modelo multimodal](/conceitos/modelos-multimodais) põe imagem e texto no mesmo espaço | Página cheia de texto miúdo vira um borrão |

Nos três, guarde a ligação com a **imagem original**. É ela que vai para o contexto de um modelo que enxerga, e é ela que a pessoa confere. O terceiro caminho tem [prática própria](/conceitos/pratica-busca-entre-imagem-e-texto).

## Vários vetores por página

Um vetor só é a **média** da página. Uma página com fotos, um preço e um mapa vira “um pouco de cada”. A saída é guardar **um vetor por pedacinho** e comparar no fim. O nome é **interação tardia** (*late interaction*).

Para cada palavra da pergunta, procura-se o pedacinho mais parecido. Depois, somam-se essas melhores notas. A conta se chama **MaxSim**:

```py varios.py
import numpy as np

preco, regiao, foto = np.eye(3)  # três assuntos, um em cada direção
paginas = {
    "A: preço, região e 3 fotos": np.array([preco, regiao, foto, foto, foto]),
    "B: preço, preço e 1 foto": np.array([preco, preco, foto]),
}
pergunta = np.array([preco, regiao])  # "preço por região": duas palavras

def um_vetor(pagina):
    m, q = pagina.mean(0), pergunta.mean(0)
    return m @ q / np.linalg.norm(m) / np.linalg.norm(q)

def maxsim(pagina):
    return (pergunta @ pagina.T).max(axis=1).sum()

for nome, p in paginas.items():
    print(f"{nome:<28} média {um_vetor(p):.2f} | MaxSim {maxsim(p):.0f} de 2")
```

```text
A: preço, região e 3 fotos   média 0.43 | MaxSim 2 de 2
B: preço, preço e 1 foto     média 0.63 | MaxSim 1 de 2
```

Só a página A tem as **duas** coisas pedidas. A média preferiu a B, porque as fotos da A diluíram o resto. O MaxSim não se distrai com fotos.

O **ColBERT** faz isso com as palavras de um texto. O **ColPali** faz com os quadradinhos da **imagem da página**, sem extrair texto antes. O preço aparece no disco:

```py varios.py
um = 384 * 4  # o vetor do e5, em float32
varios = (1024 + 6) * 128 * 2  # ColPali: vetores por página x dimensões x float16
print(f"por página: {um / 1024:.1f} KB contra {varios / 1024:.1f} KB ({varios // um} vezes)")
print(f"100 mil páginas: {um * 1e5 / 1e9:.2f} GB contra {varios * 1e5 / 1e9:.0f} GB")
```

```text
por página: 1.5 KB contra 257.5 KB (171 vezes)
100 mil páginas: 0.15 GB contra 26 GB
```

O valor por página é o do artigo do ColPali. Há técnicas que juntam vetores parecidos e reduzem isso. Outra saída é usar o MaxSim só para [reordenar](/conceitos/reranking) os 50 candidatos de uma busca comum. Os modelos citados não foram executados aqui.

## Contexto longo: e se eu mandar tudo?

Alguns modelos aceitam livros inteiros. Então, para que buscar? Vamos contar tokens, com tamanhos inventados:

```py custo.py
TRECHOS = 3_000  # o que o RAG manda por pergunta
for nome, documento in (("regulamento", 6_000), ("manual", 80_000), ("acervo", 5_000_000)):
    print(
        f"{nome:<12}{documento:>10,} tokens por pergunta | {documento / TRECHOS:>7,.0f} vezes o RAG"
    )
```

```text
regulamento      6,000 tokens por pergunta |       2 vezes o RAG
manual          80,000 tokens por pergunta |      27 vezes o RAG
acervo       5,000,000 tokens por pergunta |   1,667 vezes o RAG
```

- **Regulamento**: mande inteiro. Não há busca para errar, nem índice para manter.
- **Manual**: depende. Poucas perguntas por dia? Inteiro. Milhares? Meça os dois. Reaproveitar o começo repetido, no [cache do modelo](/conceitos/batching-e-kv-cache), barateia.
- **Acervo**: não cabe. E cada cliente só pode ver a [sua parte](/conceitos/autorizacao-no-rag).

Caber não é o mesmo que ser **usado**. Um estudo de 2023, *Lost in the Middle*, viu modelos acertarem mais quando a informação estava no **começo ou no fim** de um contexto longo. Os modelos mudam rápido: teste o seu, com a resposta em posições diferentes.

Por isso o **documento inteiro** é uma *baseline*, a régua de comparação. Se o seu RAG perde para ela num documento que cabe, a busca está jogando informação fora.

> [!atencao] Começar pelo mais sofisticado
>
> Antes de indexar imagens de páginas, conte quantas perguntas reais dependem de figura. Se forem 3 em 100, uma legenda bem escrita pode resolver.
