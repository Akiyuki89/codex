> [!definicao]
>
> Muito trabalho com texto se resolve **sem rede neural**: saber a **intenção** de uma mensagem, **extrair** os dados que estão nela e **achar** documentos por códigos e termos raros.

> [!analogia] A telefonista
>
> “Alô, aqui é a Marta, quero falar sobre a fatura **1187**.” Em dois segundos, a telefonista fez três coisas: entendeu o **assunto** (cobrança), anotou o **número** (1187) e puxou a **ficha certa** pelo número, e não por um parecido. Se não entende o assunto, ela não chuta: passa para alguém.

```animacao
telefonista-ml
```

## Classificação de intenção

**Intenção** é o que a pessoa quer fazer: cancelar, pagar, pedir ajuda. É uma [classificação](/conceitos/tipos-de-tarefa-em-ml) de texto curto:

```py intencao.py
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline

exemplos = {
    "cobrança": [
        "fui cobrado duas vezes",
        "meu boleto venceu",
        "não recebi a fatura",
        "quero a segunda via do boleto",
        "o valor da fatura veio errado",
        "estorno do pagamento em dobro",
        "como pago com cartão",
        "cobrança que não reconheço",
    ],
    "acesso": [
        "esqueci minha senha",
        "não consigo entrar na conta",
        "meu usuário está bloqueado",
        "o código de login não chega",
        "quero trocar a senha",
        "a tela de login não abre",
        "perdi o acesso ao email",
        "entrar com outra conta",
    ],
    "cancelar": [
        "quero cancelar o plano",
        "encerrar minha assinatura",
        "como faço para cancelar",
        "não quero mais o serviço",
        "desejo encerrar a conta",
        "cancelamento da assinatura",
        "parar de assinar",
        "quero sair do plano",
    ],
}
textos = [t for ts in exemplos.values() for t in ts]
rotulos = [k for k, ts in exemplos.items() for _ in ts]
modelo = make_pipeline(
    TfidfVectorizer(strip_accents="unicode", ngram_range=(1, 2)), LogisticRegression(alpha=0.1)
).fit(textos, rotulos)

def intencao(texto, minimo=0.5):
    p = modelo.predict_proba([texto])[0]
    return f"{modelo.classes_[p.argmax()] if p.max() >= minimo else 'não sei'} ({p.max():.2f})"

for t in (
    "recebi um boleto errado",
    "minha senha não funciona",
    "queria encerrar o plano",
    "qual o horário de vocês?",
):
    print(f"{t:<27} -> {intencao(t)}")
```

```text
recebi um boleto errado     -> cobrança (0.80)
minha senha não funciona    -> acesso (0.78)
queria encerrar o plano     -> cancelar (0.84)
qual o horário de vocês?    -> não sei (0.46)
```

O destino **“não sei”** é parte do projeto. Sem ele, a pergunta sobre horário cairia em alguma das três filas. O corte de 0,5 foi escolhido no olho, para o exemplo: no seu caso, escolha com dados de [validação](/conceitos/limiar-e-custo-do-erro).

## Extração de entidades e padrões

**Entidades** são os dados dentro da frase: pessoa, data, valor, código. O reconhecimento delas se chama *NER* (*named entity recognition*).

Se o dado tem **formato fixo**, uma expressão regular resolve, e você sabe exatamente por quê:

```py extrair.py
import re

PADROES = {
    "codigo": r"\bERR_\d{3}\b",
    "pedido": r"\bPED-\d{4,}\b",
    "valor": r"R\$\s?\d{1,3}(?:\.\d{3})*,\d{2}\b",
    "data": r"\b\d{2}/\d{2}/\d{4}\b",
    "email": r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+",
}

def extrair(texto):
    achados = {k: re.findall(p, texto) for k, p in PADROES.items()}
    return {k: v for k, v in achados.items() if v}

print(
    extrair("Deu ERR_042 no PED-10233 de R$ 1.250,90 em 03/12/2026. Avise ana@exemplo.com.br.")
)
print(extrair("deu err 42 no pedido 10233, uns mil e duzentos reais, semana passada"))
```

```text
{'codigo': ['ERR_042'], 'pedido': ['PED-10233'], 'valor': ['R$ 1.250,90'], 'data': ['03/12/2026'], 'email': ['ana@exemplo.com.br']}
{}
```

A segunda frase diz quase o mesmo, e a regra não achou **nada**. Para nome de pessoa, produto ou “semana passada”, a linguagem varia demais: use um modelo de NER ou uma [extração com LLM](/conceitos/saidas-estruturadas-de-llms).

| Dado | Ferramenta |
| --- | --- |
| Código, CNPJ, data, CEP | Expressão regular mais validação (dígito verificador, data que existe) |
| Nome de produto do seu catálogo | Lista fechada, com a [chave normalizada](/conceitos/texto-e-normalizacao-em-nlp) |
| Pessoa, empresa, endereço | Modelo de NER |
| Campo que depende de entender a frase | LLM com formato conferido |

## Busca por identificadores, siglas e termos raros

Quem digita `ERR_042` quer **aquele** erro. O corte de palavras pode estragar tudo:

```py
from sklearn.feature_extraction.text import CountVectorizer

frase = ["Falha ERR_042 no módulo NF-e, versão 2.10"]
for nome, padrao in [("padrão", r"(?u)\b\w\w+\b"), ("cuidadoso", r"\w+(?:[-.]\w+)*")]:
    print(
        f"{nome:<10}",
        list(CountVectorizer(token_pattern=padrao).fit(frase).get_feature_names_out()),
    )
```

```text
padrão     ['10', 'err_042', 'falha', 'módulo', 'nf', 'no', 'versão']
cuidadoso  ['2.10', 'err_042', 'falha', 'módulo', 'nf-e', 'no', 'versão']
```

No corte padrão do scikit-learn, “NF-e” virou “nf”, e a versão 2.10 virou “10”. Buscar “NF-e 2.10” traria qualquer coisa com “nf” e “10”.

Três cuidados que funcionam bem juntos:

- **Um campo à parte** para identificadores, com comparação exata, consultado primeiro.
- **Uma lista de siglas** com o nome por extenso, para “NF-e” achar “nota fiscal eletrônica”.
- **Palavra rara vale ouro.** O [IDF alto](/conceitos/bag-of-words-tf-idf-e-bm25) já ajuda: um código que aparece em um documento só pesa mais que todo o resto da consulta.

> [!sim] Deixe a regra resolver o que ela sabe
>
> Se a mensagem tem um código de pedido válido, consulte o banco e responda. Mande para o modelo só o que sobrou. Fica mais barato, mais rápido e dá para explicar.

> [!atencao] Cuidado com o que você extrai
>
> CPF, e-mail e telefone são dados pessoais. Extrair já é tratar esses dados. Se só precisa **esconder** do registro, use os mesmos padrões para trocar por `[email]` antes de gravar, e veja [privacidade em ML](/conceitos/privacidade-de-dados-em-ml).
