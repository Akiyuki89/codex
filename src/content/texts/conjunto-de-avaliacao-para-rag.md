> [!definicao]
>
> O **conjunto de avaliação** é uma lista de **perguntas** com a **evidência** certa de cada uma. É a prova que o seu sistema de busca faz toda vez que você muda alguma coisa.

> [!analogia] O treino do cão farejador
>
> Para treinar, o instrutor **esconde** o objeto e anota onde. Assim, ele sabe se o cão acertou. Esconde em lugares óbvios e em lugares difíceis. E deixa **salas vazias**, sem nada: um cão que late em toda sala parece ótimo até a primeira sala vazia.

```animacao
cao-farejador-ml
```

## De onde vêm os casos

**Perguntas reais** são as melhores: têm gíria, erro de digitação e pressa. Tire dos chamados e do campo de busca. Antes de guardar, **anonimize**: remova nome, e-mail, telefone, número de pedido.

```py anonimizar.py
import re
REGRAS = [(r"[\w.+-]+@[\w-]+\.[\w.]+", "<email>"),
          (r"\(?\d{2}\)?\s?9?\d{4}-?\d{4}\b", "<telefone>"),
          (r"\b(pedido|nota)\s*(nº|n\.|#)?\s*\d+", r"\1 <numero>")]

def anonimizar(texto):
    for padrao, troca in REGRAS: texto = re.sub(padrao, troca, texto, flags=re.I)
    return texto

print(anonimizar("oi, aqui é a Lia, lia@exemplo.com, (11) 90000-0000, cadê o pedido 8812?"))
```

```text
oi, aqui é a Lia, <email>, <telefone>, cadê o pedido <numero>?
```

“Lia” passou. Regras pegam formatos, e nome próprio não tem formato. Uma pessoa precisa ler o que sobrou.

**Casos criados** cobrem o que ainda não aconteceu: a sigla nova, a regra rara, o cliente estrangeiro. Quem escreve não deve copiar as palavras do documento, ou a prova vira “ache a frase igual”. Um modelo pode **sugerir** perguntas. Alguém revisa todas.

## Os tipos de pergunta

| Tipo | Exemplo | O que ele testa |
| --- | --- | --- |
| Paráfrase | “em quanto tempo consigo meu dinheiro de volta?” | Achar sem palavra em comum |
| Nome próprio | “o Tucano roda a que horas?” | Palavras só da casa |
| Sigla ou código | “apareceu E-503 na tela” | Correspondência exata |
| Várias evidências | “quanto tempo guardam o backup e a auditoria?” | Juntar partes |
| **Sem resposta** | “vocês têm aplicativo para relógio?” | Saber recusar |

As sem resposta são as mais esquecidas. Escreva perguntas **plausíveis**, do mesmo assunto. “Qual a capital da França?” é fácil demais de recusar.

## Evidência graduada

Marcar só “certo ou errado” perde informação. A **relevância graduada** dá uma nota: **2** para o trecho que responde, **1** para o que ajuda, 0 para o resto.

Este é o `perguntas.csv` da etapa, para o [acervo de 48 textos](/conceitos/pratica-dois-modelos-de-embedding). A última coluna diz `trecho=nota`:

```csv perguntas.csv
id|parte|tipo|idioma|pergunta|evidencias
p01|dev|parafrase|pt|esqueci como entro no sistema, e agora?|a01=2 a02=1
p02|dev|parafrase|pt|em quanto tempo consigo meu dinheiro de volta?|a10=2
p03|dev|parafrase|pt|como baixo a lista das minhas cartas numa planilha?|a16=2 a17=1
p04|dev|parafrase|pt|dá para deixar a tela preta?|a44=2
p05|dev|parafrase|pt|a internet caiu, ainda consigo vender?|a45=2
p06|dev|parafrase|pt|quem pode abaixar o preço para o freguês?|a25=2 a05=1
p07|dev|nome|pt|o que o Juriti faz?|a34=2 a08=1
p08|dev|nome|pt|quantas raras tem a Aurora Boreal?|a20=2
p09|dev|nome|pt|o Tucano roda a que horas?|a35=2
p10|dev|sigla|pt|como ligo o SSO?|a04=2 a09=1
p11|dev|sigla|pt|onde assino o DPA?|a39=2
p12|dev|sigla|pt|o que significa E-417?|a31=2
p13|dev|sigla|pt|limite de chamadas antes do 429|a28=2
p14|dev|multi|pt|quanto demora o atendimento no plano mais caro?|a43=2 a09=2
p15|dev|multi|pt|quais planos aceitam a balança postal, e como ela funciona?|a08=2 a37=2
p16|dev|parafrase|en|how do I get a refund?|a10=2
p17|dev|parafrase|en|can I keep selling while offline?|a45=2
p18|dev|sem|pt|vocês têm aplicativo para relógio?|
p19|dev|sem|pt|qual é a cotação do dólar hoje?|
p20|dev|sem|pt|posso parcelar a mensalidade em 12 vezes?|
p21|teste|parafrase|pt|errei a senha várias vezes e não entro mais|a02=2 a01=1
p22|teste|parafrase|pt|parei de pagar, o que acontece com a loja?|a12=2 a11=1
p23|teste|parafrase|pt|o cliente se arrependeu e quer outra carta|a23=2
p24|teste|parafrase|pt|cadastrei a mesma carta duas vezes|a18=2
p25|teste|parafrase|pt|guardar uma carta para um freguês buscar depois|a19=2
p26|teste|parafrase|pt|está tudo travando no celular|a46=2
p27|teste|nome|pt|quantas cartas cabem no Sabiá?|a07=2
p28|teste|nome|pt|código das cartas da Mata Atlântica|a21=2
p29|teste|nome|pt|o Harpia tem limite de lojas?|a09=2
p30|teste|sigla|pt|perdi o celular do 2FA|a03=2
p31|teste|sigla|pt|quando chega a NFS-e?|a13=2
p32|teste|sigla|pt|apareceu E-503 na tela|a32=2
p33|teste|sigla|pt|prazo da LGPD para responder|a38=2
p34|teste|multi|pt|por quanto tempo ficam guardados o backup e a auditoria?|a41=2 a40=2
p35|teste|multi|pt|o que um gerente pode fazer que o balconista não pode?|a05=2 a25=2
p36|teste|parafrase|en|how long is the gift card valid?|a27=2
p37|teste|sigla|en|what is the API rate limit?|a28=2
p38|teste|sem|pt|vocês compram cartas usadas de clientes?|
p39|teste|sem|pt|qual é o telefone do dono da empresa?|
p40|teste|sem|pt|tem desconto para estudantes?|
```

Aqui, cada texto do acervo é curto, e apontar o texto basta. Em documentos longos, anote **documento, versão e posição**, para a evidência [sobreviver à troca do corte](/conceitos/experimentos-de-chunking).

## Conferir o próprio conjunto

O conjunto também tem defeitos. Rode uma conferência antes de confiar:

```py conferir_conjunto.py
from collections import Counter
from acervo import PERGUNTAS, IDS, ACERVO

print(len(PERGUNTAS), "perguntas |", dict(Counter(p["tipo"] for p in PERGUNTAS)))
print(
    "por parte:",
    dict(Counter(p["parte"] for p in PERGUNTAS)),
    "| por idioma:",
    dict(Counter(p["idioma"] for p in PERGUNTAS)),
)
citados = {e for p in PERGUNTAS for e in p["evidencias"]}
print("evidência que não existe:", citados - set(IDS))
print(
    "pergunta repetida:",
    [t for t, n in Counter(p["pergunta"] for p in PERGUNTAS).items() if n > 1],
)
tema = {a["id"]: a["tema"] for a in ACERVO}
por_tema = Counter(
    tema[max(p["evidencias"], key=p["evidencias"].get)] for p in PERGUNTAS if p["evidencias"]
)
print("perguntas por tema:", " ".join(f"{t}={n}" for t, n in por_tema.items()))
print("textos que ninguém pergunta:", len(set(IDS) - citados), "de", len(IDS))
```

```text
40 perguntas | {'parafrase': 15, 'nome': 6, 'sigla': 9, 'multi': 4, 'sem': 6}
por parte: {'dev': 20, 'teste': 20} | por idioma: {'pt': 36, 'en': 4}
evidência que não existe: set()
pergunta repetida: []
perguntas por tema: acesso=5 cobranca=7 acervo=5 suporte=5 vendas=3 integracoes=2 privacidade=3 api=4
textos que ninguém pergunta: 13 de 48
```

Todos os temas aparecem, e um bom pedaço do acervo **nunca é perguntado**. Um defeito ali passaria despercebido. É um mapa do que escrever a seguir.

> [!sim] Comece com 30
>
> Trinta perguntas honestas, escritas em uma tarde, já derrubam muita ideia ruim. Acrescente cada erro que aparecer em produção.

> [!nao] Só perguntas que o sistema acerta
>
> Um conjunto em que tudo dá 100% não mede nada. Guarde as difíceis.

> [!atencao] O conjunto envelhece
>
> A política mudou de 15 para 30 dias, e a evidência antiga virou erro no gabarito. Guarde a data e a versão do acervo junto do conjunto, e revise os dois juntos.
