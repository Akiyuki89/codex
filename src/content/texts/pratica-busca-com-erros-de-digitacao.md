> [!definicao]
>
> Nesta prática, você compara **TF-IDF de palavras** com **TF-IDF de caracteres** em quatro tipos de consulta: limpa, sem acento, com erro de digitação e com códigos como `ERR_042`.

> [!analogia] A letra do médico
>
> O farmacêutico recebe uma receita com um garrancho: “amx…cilna”. Ele não procura a palavra inteira. Reconhece **pedaços**, o começo, o meio e o fim, e chega a **amoxicilina**. Mas, se o garrancho está na **dosagem**, adivinhar por pedaço é perigoso: 250 e 520 têm os mesmos algarismos. Ali, só vale a leitura exata.

```animacao
letra-do-medico-ml
```

## O desafio

Compare TF-IDF de palavras e caracteres em consultas com acentos, erros de digitação e códigos como ERR_042.

## 1. O acervo e as consultas

São 20 artigos de ajuda. Alguns códigos se parecem de propósito.

```py busca.py
docs = [
    "Como emitir a segunda via do boleto",
    "Alterar a data de vencimento da fatura",
    "Cancelamento da assinatura e reembolso",
    "Recuperar senha de acesso",
    "Configuração de notificações por e-mail",
    "Exportar relatório de vendas em planilha",
    "Integração com nota fiscal eletrônica",
    "Adicionar usuário e definir permissões",
    "Erro ERR_042: cartão recusado",
    "Erro ERR_024: tempo esgotado no servidor",
    "Erro ERR_420: arquivo grande demais",
    "Erro ERR_104: sessão expirada",
    "Autenticação em duas etapas",
    "Importar contatos de um arquivo CSV",
    "Mudar o idioma e o fuso horário",
    "Política de privacidade e exclusão de dados",
    "Limite de requisições da API",
    "Webhook: receber avisos de pagamento",
    "Sincronizar estoque entre lojas",
    "Período de teste e troca de plano",
]

consultas = {
    "limpa": [
        ("segunda via do boleto", 0),
        ("cancelamento da assinatura", 2),
        ("exportar relatório", 5),
        ("definir permissões", 7),
        ("fuso horário", 14),
    ],
    "sem acento": [
        ("configuracao de notificacoes", 4),
        ("integracao nota eletronica", 6),
        ("autenticacao", 12),
        ("politica de exclusao", 15),
        ("periodo de teste", 19),
    ],
    "digitação": [
        ("cancelameto asinatura", 2),
        ("recupera senh", 3),
        ("sincronisar estoqe", 18),
        ("requisisões api", 16),
        ("relatorio vemdas", 5),
    ],
    "código": [("ERR_042", 8), ("err_024", 9), ("ERR 420", 10), ("ERR104", 11), ("CSV", 13)],
}
print(len(docs), "documentos |", sum(map(len, consultas.values())), "consultas")
```

```text
20 documentos | 20 consultas
```

## 2. As buscas

O `char_wb` corta pedaços de 2 a 4 letras **dentro** de cada palavra. A nota é a [semelhança de cosseno](/conceitos/vetores-e-distancias).

```py busca.py
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer

def criar(**opcoes):
    v = TfidfVectorizer(**opcoes)
    D = v.fit_transform(docs)
    return lambda q: (D @ v.transform([q]).T).toarray()[
        :, 0
    ]  # linhas já têm tamanho 1: produto = cosseno

palavra_crua = criar()
palavra = criar(strip_accents="unicode")
letras = criar(analyzer="char_wb", ngram_range=(2, 4), strip_accents="unicode")
buscas = {
    "palavra, com acento": palavra_crua,
    "palavra": palavra,
    "letras": letras,
    "soma": lambda q: palavra(q) + letras(q),
}

def posicao(notas, certo):
    """1 = primeiro lugar. Nota zero = não achou. Empate conta contra."""
    return None if notas[certo] == 0 else int((notas >= notas[certo]).sum())

print(f"{'acertos em 1º lugar':<21}" + "".join(f"{t:>12}" for t in consultas))
for nome, b in buscas.items():
    print(
        f"{nome:<21}"
        + "".join(
            f"{sum(posicao(b(q), c) == 1 for q, c in qs):>10}/5" for qs in consultas.values()
        )
    )
```

```text
acertos em 1º lugar         limpa  sem acento   digitação      código
palavra, com acento           5/5         2/5         1/5         3/5
palavra                       5/5         5/5         2/5         3/5
letras                        5/5         5/5         5/5         5/5
soma                          5/5         5/5         5/5         5/5
```

## 3. Olhar os erros

O número diz quem ganhou. Os casos dizem **por quê**:

```py busca.py
for tipo in ("digitação", "código"):
    for q, certo in consultas[tipo]:
        p, l = posicao(palavra(q), certo), posicao(letras(q), certo)
        print(f"{q:<22} posição por palavra: {p or 'não achou':<9} | por letras: {l}")
```

```text
cancelameto asinatura  posição por palavra: não achou | por letras: 1
recupera senh          posição por palavra: não achou | por letras: 1
sincronisar estoqe     posição por palavra: não achou | por letras: 1
requisisões api        posição por palavra: 1         | por letras: 1
relatorio vemdas       posição por palavra: 1         | por letras: 1
ERR_042                posição por palavra: 1         | por letras: 1
err_024                posição por palavra: 1         | por letras: 1
ERR 420                posição por palavra: não achou | por letras: 1
ERR104                 posição por palavra: não achou | por letras: 1
CSV                    posição por palavra: 1         | por letras: 1
```

As letras ganharam em tudo? Falta um teste: um código que **não existe**.

```py
for q in ("ERR_042", "ERR_043"):
    print(q)
    for i in np.argsort(-letras(q))[:3]:
        print(f"   letras {letras(q)[i]:.2f} | palavra {palavra(q)[i]:.2f} | {docs[i]}")
```

```text
ERR_042
   letras 0.56 | palavra 0.53 | Erro ERR_042: cartão recusado
   letras 0.30 | palavra 0.00 | Erro ERR_024: tempo esgotado no servidor
   letras 0.28 | palavra 0.00 | Erro ERR_104: sessão expirada
ERR_043
   letras 0.51 | palavra 0.00 | Erro ERR_042: cartão recusado
   letras 0.34 | palavra 0.00 | Erro ERR_024: tempo esgotado no servidor
   letras 0.32 | palavra 0.00 | Erro ERR_104: sessão expirada
```

Para o `ERR_043`, a busca por palavra diz a verdade: **nada**. A busca por letras responde com o `ERR_042`, e quem lê com pressa segue a instrução do erro errado. É a dosagem na letra do médico.

## O que concluir

- Tirar acento dos dois lados levou “sem acento” de 2 para 5 acertos, com **uma opção** no código.
- Pedaços de letras resolveram as consultas tortas, que a busca por palavra nem enxergava.
- A mesma tolerância é um defeito quando o pedido é **exato**. Para códigos, compare a palavra inteira primeiro e, se nada vier, mostre os parecidos com um aviso: “não achei ERR_043; você quis dizer ERR_042?”.

## Limitação

São 20 documentos e 20 consultas escritos por quem montou o teste. Os erros de digitação são **imaginados**, e não colhidos de um registro real de buscas. Com milhares de documentos, os pedaços de letras se repetem muito mais, e a confusão cresce junto com o índice. A soma das notas com peso igual também foi uma escolha sem ajuste.

## Vá além

1. Pegue 30 consultas reais da busca do seu sistema e refaça a tabela.
2. Mande consultas com cara de código (`[A-Z]+_\d+`) para uma comparação exata antes de tudo.
3. Troque os pedaços de 2 a 4 letras por 3 a 5. O índice encolhe ou cresce? E os acertos?
