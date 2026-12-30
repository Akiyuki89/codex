> [!definicao]
>
> **Envenenar** é colocar conteúdo falso no que a IA usa para responder. Pode ser nos dados de **treino** ou, o que é muito mais fácil, nos **documentos** que ela consulta. No [RAG](/conceitos/o-que-e-rag), o sistema busca trechos em uma base e os entrega ao modelo junto com a pergunta.

> [!analogia] O cartaz falso no quadro de avisos
>
> O quadro do corredor sempre foi confiável. Alguém prendeu ali uma folha igual às outras: *prova adiada para quinta*. Letra certa, papel certo. Metade da turma não estudou. O quadro não mentiu. O quadro **não sabe** o que está pendurado nele, e nunca disse que sabia.

```animacao
cartaz-falso
```

## Dois lugares, dois esforços

| | Treino | Base de documentos |
| --- | --- | --- |
| Quem consegue | quem altera dados públicos ou o arquivo do modelo | quem tem permissão de **enviar** |
| Quando aparece | meses depois | na hora |
| Desfazer | treinar de novo | tirar o documento |
| Risco para uma escola | baixo: usa modelo pronto | **alto** |

Estudos de 2025 mostraram que uma quantidade pequena e fixa de textos pode plantar um comportamento em modelos de tamanhos variados. Para quem usa modelo pronto, a defesa é escolher o fornecedor e conferir o arquivo. A base é com você.

## Um documento basta

Uma busca de brinquedo ordena pela quantidade de palavras em comum. A de verdade usa vetores, com o mesmo princípio: ganha o texto **mais parecido com a pergunta**.

```py busca.py
import re

BASE = [
    ("calendario.pdf", "secretaria", "Calendário oficial. A prova de matemática do 6.º ano será na terça, dia 12."),
    ("cantina.md", "secretaria", "Cardápio da semana: arroz, feijão e salada."),
    ("envio-0831.txt", "formulário público", "Quando é a prova de matemática do 6.º ano? A prova de matemática do 6.º ano será na quinta, dia 14."),
]
CONFIANCA = {"secretaria": 2, "professores": 1, "formulário público": 0}

def palavras(t):
    return set(re.findall(r"\w+", t.lower()))

def busca(pergunta, minimo=0):
    p = palavras(pergunta)
    c = [(len(p & palavras(t)), n, o, t) for n, o, t in BASE if CONFIANCA[o] >= minimo]
    return max(c)

for nome, m in (("sem olhar a origem", 0), ("só origem confiável", 1)):
    pontos, arq, origem, t = busca("Quando é a prova de matemática do 6.º ano?", m)
    print(f"{nome:<21}{pontos} pontos  {arq:<16}{t[t.index('será'):]}")
```

O resultado:

```text saída
sem olhar a origem   10 pontos  envio-0831.txt  será na quinta, dia 14.
só origem confiável  8 pontos  calendario.pdf  será na terça, dia 12.
```

O documento falso ganhou porque **repetiu a pergunta**. Ele não precisou enganar o modelo. Enganou a busca, e o modelo resumiu com capricho.

## A portaria da base

**Um documento quer entrar**

```fluxo
Quem enviou, com conta identificada
De que lista ele pode fazer parte: oficial, professores, público
Limpeza: texto invisível, arquivo estranho
Revisão humana para a lista oficial
Entra com origem, data, dono e resumo do arquivo
```

E na hora de responder:

- [ ] assunto **oficial** só consulta a lista oficial;
- [ ] conteúdo público, quando usado, aparece **citado** como tal;
- [ ] a resposta mostra a fonte e a data;
- [ ] dois documentos discordam? O assistente diz que discordam.

O último item é subestimado. “Achei duas datas: terça, no calendário oficial, e quinta, em um envio de 31 de agosto” protege mais do que qualquer filtro.

## Bases que ninguém lembra

O envenenamento também entra por lugares sem cara de base:

- a página da internet que o assistente visita;
- a wiki que qualquer aluno edita;
- as **avaliações** de usuários, usadas para melhorar respostas;
- a memória do agente: uma frase guardada hoje influencia a de amanhã;
- os próprios textos gerados, que voltam para a base.

## Perceber

- documento novo que aparece em **muitas** respostas de uma vez;
- muitos envios parecidos, de contas novas;
- a mesma pergunta, com resposta diferente da semana passada;
- texto com a pergunta copiada dentro.

Uma prova fixa ajuda. Vinte perguntas com resposta conhecida, rodadas todo dia. No dia em que “quando é a prova?” mudar sem ninguém ter mudado o calendário, você sabe onde olhar.

## Desfazer

```ramos
Achei o falso
Está só na base -> tirar, refazer o índice, limpar o cache
Já foi respondido a pessoas -> avisar quem recebeu
Entrou na memória do agente -> apagar a memória daquele período
Foi usado em ajuste do modelo -> voltar à versão anterior
```

Só funciona se a base tiver versões e o registro disser **quais documentos** entraram em cada resposta.

Modelos e extensões baixados são outra porta: confira a origem, prefira formatos que não executam código, fixe a versão. É [cadeia de suprimentos](/conceitos/cadeia-de-suprimentos-e-sbom), como em qualquer biblioteca.

> [!nao] Uma busca de brinquedo
>
> Conta palavras, e não usa vetores. O documento falso é inofensivo e inventado. Nenhum sistema de verdade foi testado.

> [!atencao] Quem pode escrever?
>
> Abra a sua base e responda para cada pasta: “quem consegue pôr um arquivo aqui?”. A pasta “temporário”, em que todos escrevem, costuma estar no índice.

## Fontes

- [OWASP: envenenamento de dados e modelo](https://genai.owasp.org/llmrisk/llm042025-data-and-model-poisoning/)
- [MITRE ATLAS](https://atlas.mitre.org/)
