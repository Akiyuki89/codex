> [!definicao]
>
> Uma **rubrica** é uma lista de critérios, cada um com a própria nota e a própria regra. Ela troca “gostei da resposta” por quatro perguntas que duas pessoas respondem **do mesmo jeito**.

> [!analogia] A correção da redação
>
> A professora não dá só um 7. Ela dá nota para **ortografia**, para **argumento**, para **cumprir o tema**. Um texto lindo que fugiu do tema perde ali, e não na ortografia. Com notas separadas, o aluno sabe **o que estudar**. Com um 7 sozinho, ele só fica triste.

```animacao
correcao-da-redacao-ml
```

## O caso do exemplo

A pergunta é “como funciona o reembolso?”. Uma pessoa escreveu a **referência**, em pontos curtos. O modelo recebeu dois trechos, e um deles está **desatualizado**:

```py rubrica.py
referencia = {"prazo de 30 dias", "volta pelo mesmo meio", "pede pelo menu Cobranças"}
contexto = {
    "r1": {"prazo de 15 dias"},                       # política antiga, que não devia estar aqui
    "r2": {"volta pelo mesmo meio", "leva 5 dias úteis"},
}
# cada afirmação da resposta e a fonte que o modelo citou
resposta = [("prazo de 15 dias", "r1"), ("volta pelo mesmo meio", "r2"),
            ("leva 5 dias úteis", "r1"), ("não tem taxa", None)]
```

Para enxergar a conta, cada afirmação virou uma etiqueta. Na vida real, são frases, e comparar frases é a parte difícil. Ela fica para [humanos e juízes](/conceitos/juiz-llm-e-ragas).

## Correção em relação à referência

**Correção** pergunta: isto é verdade, segundo a referência? É a visão de quem usa o sistema.

```py rubrica.py
afirmacoes = {a for a, _ in resposta}
corretas = afirmacoes & referencia
print(f"correção:   {len(corretas)}/{len(afirmacoes)}", sorted(corretas))
```

```text
correção:   1/4 ['volta pelo mesmo meio']
```

“Leva 5 dias úteis” não está na referência. Isso quer dizer **errado** ou “a referência esqueceu”? Só uma pessoa sabe. Por isso, marque três valores: certo, errado e **não sei julgar**.

## Fidelidade ao contexto e completude

**Fidelidade** (*faithfulness*) pergunta outra coisa: isto está **nos trechos** que o modelo recebeu? É a medida da invenção. **Completude** olha para o outro lado: do que se esperava, quanto apareceu?

```py rubrica.py
apoiadas = {a for a in afirmacoes if any(a in fatos for fatos in contexto.values())}
print(f"fidelidade: {len(apoiadas)}/{len(afirmacoes)} | sem apoio:", sorted(afirmacoes - apoiadas))
print(f"completude: {len(corretas)}/{len(referencia)} | faltou:", sorted(referencia - afirmacoes))
```

```text
fidelidade: 3/4 | sem apoio: ['não tem taxa']
completude: 1/3 | faltou: ['pede pelo menu Cobranças', 'prazo de 30 dias']
```

Olhe o prazo de 15 dias. Ele é **fiel** e **errado**. O modelo leu direito um documento velho. Trocar o modelo não resolveria nada: o defeito está na busca, que trouxe a versão vencida.

| | Fiel ao contexto | Sem apoio no contexto |
| --- | --- | --- |
| **Correto** | O objetivo | Acertou de memória, ou por sorte |
| **Errado** | Contexto ruim ou vencido | Invenção |

O canto de cima à direita engana. A resposta está certa hoje, sem prova, e o próximo acerto não está garantido. Conte como **falha** de fidelidade.

## Precisão das citações

A frase tem uma fonte ao lado. A fonte **sustenta** aquela frase?

```py rubrica.py
citadas = [(a, f) for a, f in resposta if f]
boas = [(a, f) for a, f in citadas if a in contexto[f]]
print(f"precisão das citações: {len(boas)}/{len(citadas)}")
print("citação errada:", [c for c in citadas if c not in boas])
print("afirmação sem citação:", [a for a, f in resposta if f is None])
```

```text
precisão das citações: 2/3
citação errada: [('leva 5 dias úteis', 'r1')]
afirmação sem citação: ['não tem taxa']
```

“Leva 5 dias úteis” está no contexto, em `r2`, e a resposta apontou `r1`. A frase é fiel, e a citação é falsa. Quem clicar não vai achar.

## A ficha para quem avalia

```text ficha-de-avaliacao.txt
Para cada AFIRMAÇÃO da resposta:
  1. Bate com a referência?        sim / não / não sei julgar
  2. Está nos trechos entregues?   sim / não
  3. A fonte citada contém isso?   sim / não / sem citação
Para a RESPOSTA inteira:
  4. Quantos pontos da referência apareceram?   __ de __
  5. Há algo perigoso se a pessoa agir assim?   sim / não
```

A quinta linha não entra em média nenhuma. Um erro perigoso reprova a resposta, mesmo que as outras notas sejam altas.

> [!sim] Avalie por afirmação
>
> Quebre a resposta em frases que dizem **uma** coisa. Discutir se um parágrafo inteiro é “fiel” não leva a lugar nenhum.

> [!nao] Somar tudo em uma nota
>
> 0,75 de média pode ser “quase tudo certo” ou “tudo certo, menos o prazo, que faz a pessoa perder dinheiro”.

> [!atencao] Resposta curta ganha fácil
>
> Quem diz só uma frase segura tira 100% em fidelidade e em citação. Sem a **completude** ao lado, você acaba premiando o sistema que fala menos.
