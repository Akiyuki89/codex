> [!definicao]
>
> O modelo não recebe documentos inteiros: recebe **trechos**. Cortar mal é o defeito mais comum desse tipo de sistema, e nenhum modelo caro compensa um trecho que começou no meio da frase.

> [!analogia] As fichas do fichário
>
> A bibliotecária copia cada assunto do livro para uma **ficha**. No alto, escreve de onde veio: "Trocas, frete da devolução". Uma ficha que diz só "são 7 dias" não serve: sete dias de quê? E quando uma página do livro muda, ela refaz **aquela ficha**, não o fichário.

```animacao
fichas-do-fichario-aws
```

## O corte

```py partir.py
def partir(texto, documento, maximo=900, sobra=1):
    """Corta por parágrafo, nunca no meio; cada trecho leva o caminho dos títulos."""
    titulos, blocos = [], []
    for p in re.split(r"\n\s*\n", texto.strip()):
        t = re.match(r"(#+)\s+(.*)", p)
        if t:
            titulos = titulos[: len(t[1]) - 1] + [t[2].strip()]
        else:
            blocos.append((" > ".join(titulos), re.sub(r"\s+", " ", p.strip())))
    trechos, atual, dono = [], [], None
    for caminho, p in blocos + [(None, "")]:
        cheio = sum(map(len, atual)) + len(p) > maximo
        if atual and (caminho != dono or cheio):
            trechos.append((dono, "\n".join(atual)))
            atual = atual[-sobra:] if caminho == dono and sobra else []
        atual.append(p)
        dono = caminho
    return [{"id": hashlib.sha256(f"{documento}{c}{t}".encode()).hexdigest()[:16], "documento": documento, "secao": c, "texto": t} for c, t in trechos]
```

- cada título abre um caminho, como `Trocas > Frete da devolução`, que acompanha o trecho;
- se uma seção é longa, o último parágrafo se **repete** no começo do próximo trecho, para a ideia não quebrar;
- o `id` é um resumo do conteúdo: mesmo texto, mesmo nome.

```text os primeiros trechos

```

O caminho entra junto no cálculo do sentido. Sem ele, "o prazo é de sete dias" ficaria parecido com qualquer outro prazo.

## E um PDF?

O corte acima espera texto com títulos. PDF, planilha e foto precisam de um passo antes:

```ramos
Como o PDF foi feito?
PDF feito no computador -> extraia o texto e confira a ordem das colunas
Papel digitalizado -> Textract, que lê imagem e tabela
Planilha -> cada linha vira uma frase com o nome das colunas
Apresentação -> título do slide como seção
```

Abra dez resultados e leia. Uma tabela de preços que vira uma fila de números soltos estraga as respostas sem dar erro nenhum.

## Refazer só o que mudou

```py indexar.py
def trocar(documento, trechos, grupo="ninguem"):
    """`grupo` diz quem pode ler. Sem ele, ninguém encontra o documento."""
    ficha = f"fichas/{documento}.json"
    antes = ler(ficha)
    agora = {t["id"]: t for t in trechos}
    novos = [t for i, t in agora.items() if i not in antes["ids"] or antes["grupo"] != grupo]
    for n in range(0, len(novos), 100):
        vetores.put_vectors(**ONDE, vectors=[
            {"key": t["id"], "data": {"float32": vetor(f"{t['secao']}. {t['texto']}")}, "metadata": {**t, "grupo": grupo}}
            for t in novos[n:n + 100]])
    velhos = [i for i in antes["ids"] if i not in agora]
    if velhos:
        vetores.delete_vectors(**ONDE, keys=velhos)
    s3.put_object(Bucket=os.environ["FICHAS"], Key=ficha, Body=json.dumps({"ids": list(agora), "grupo": grupo}))
    return {"trechos": len(agora), "calculados": len(novos), "apagados": len(velhos)}
```

Uma **ficha** no S3 guarda os nomes dos trechos da última vez. Compare a lista velha com a nova:

- nome que não existia: calcular e gravar;
- nome que sumiu: apagar do índice;
- nome igual: não fazer nada.

```text o mesmo documento, em cinco situações
primeira vez           {'trechos': 3, 'calculados': 3, 'apagados': 0}
o mesmo arquivo        {'trechos': 3, 'calculados': 0, 'apagados': 0}
mudou '7 dias' para 10 {'trechos': 3, 'calculados': 1, 'apagados': 1}
agora só para o RH     {'trechos': 3, 'calculados': 3, 'apagados': 0}
documento apagado      {'trechos': 0, 'calculados': 0, 'apagados': 3}
```

Mudar "7 dias" para "10 dias" recalculou **um** trecho e apagou **um**. Apagar é metade do trabalho. Sem isso, a regra velha continuaria no índice, e o assistente citaria as duas.

A quarta linha mostra outro caso: o texto é igual, e o **grupo** mudou. Os três trechos são gravados de novo, porque a permissão mora neles.

## Quem pode ler

O grupo vem de uma etiqueta no próprio arquivo do S3, posta por quem o publica. Se ela faltar, o valor é `ninguem`, e o documento não aparece para pessoa alguma. Errar para o lado fechado gera uma reclamação. Errar para o lado aberto gera um vazamento do RH.

## O índice

```hcl main.tf
resource "aws_s3vectors_index" "trechos" {
  vector_bucket_name = aws_s3vectors_vector_bucket.trechos.vector_bucket_name
  index_name         = "trechos"
  data_type          = "float32"
  dimension          = 512
  distance_metric    = "cosine"

  # o texto vem junto na resposta, mas não serve de filtro
  metadata_configuration { non_filterable_metadata_keys = ["texto"] }
}
```

- `dimension` precisa ser igual ao tamanho que o modelo devolve, 512. Trocar de modelo exige um índice novo.
- `texto` volta na resposta, mas não serve de filtro. Filtros são para campos curtos, como `grupo`.

Falta ligar a busca por **palavras** em português, que o S3 Vectors faz desde 2026. O recurso do Terraform nesta versão ainda não tem esse campo, e um comando resolve:

```bash uma vez, depois de criar o índice
aws s3vectors update-metadata-configuration \
  --vector-bucket-name quitanda-trechos --index-name trechos \
  --add '{"textSearchConfigurations":[{"metadataKey":"texto","language":"pt"}]}'
```

Ele só vale para índices no modo `ENHANCED`, o padrão dos baldes de vetores criados desde 30 de setembro de 2026.

## A fila no meio

Alguém arrasta 400 arquivos para a pasta, e chegam 400 avisos juntos. A fila segura o ritmo, repete o que falhou e, na terceira falha, separa o aviso em uma fila de erros. Um alarme nela conta quantos documentos **não** entraram no índice. Sem esse alarme, a pessoa acha que o assistente já leu.

## O que foi testado

O corte e as cinco situações rodaram com o S3 em um emulador, e com o modelo e o índice trocados por versões de mentira. O Terraform planeja 15 recursos. O comando acima foi conferido na definição oficial da API.

A seguir, [responder aos poucos e com fontes](/conceitos/assistente-na-aws-api-com-streaming-e-citacoes).

> [!atencao] Trocar o modelo que calcula o sentido é mudar de idioma
>
> Os números de um modelo não se comparam com os de outro. Crie um índice novo, encha, compare a qualidade e só então vire a chave. Misturar os dois no mesmo índice devolve resultados sem pé nem cabeça.
