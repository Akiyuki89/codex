> [!definicao]
>
> **Prompt injection** é quando um texto lido por um modelo de linguagem contém **instruções** que ele acaba seguindo. **Direta**: a própria pessoa escreve. **Indireta**: a instrução está em uma página, e-mail ou documento que o modelo foi ler.

> [!analogia] O neto que lê a carta em voz alta
>
> O avô não enxerga bem e pede: “leia para mim”. A carta diz: “entregue ao portador a caixa do armário”. Um leitor lê a frase. Um leitor distraído levanta e busca a caixa. O avô só pediu a leitura.

```animacao
carta-em-voz-alta
```

## Parecida com SQL injection, e pior

As duas misturam dado e comando. No banco existe solução de raiz: o [parâmetro](/conceitos/sql-injection-entender-e-fechar) viaja por um caminho separado. No modelo **não existe esse caminho**. Instrução, pergunta e documento viram uma só sequência de texto. Marcar “daqui até aqui são dados” ajuda e não garante.

Aceite isso no projeto: **um dia ele vai obedecer ao texto errado**. O que acontece nesse dia?

## Os três ingredientes do estrago

| Ingrediente | No assistente da escola |
| --- | --- |
| alcança dado **privado** | boletins, telefones |
| lê conteúdo **não confiável** | e-mails de fora, páginas |
| consegue **mandar para fora** | enviar e-mail, abrir endereço |

Com os três juntos, um e-mail recebido pode fazer o assistente enviar telefones a um estranho. Tire **qualquer um** e o caminho se fecha. É a pergunta mais útil ao desenhar um sistema com IA.

O terceiro tem uma forma discreta: a resposta conter uma **imagem** com endereço de fora. O navegador busca a imagem e leva o dado no endereço, sem ninguém clicar.

## A decisão fora do modelo

O modelo **propõe**. O programa decide, com regras comuns, que não leem texto:

```py portaria.py
# o que cada ferramenta pode, decidido por pessoas
REGRAS = {
    "ver_horario":   {"grave": False, "externo": False},
    "ver_boletim":   {"grave": False, "externo": False},
    "enviar_email":  {"grave": True,  "externo": True},
}
FILHOS = {"rosa": {"ana"}}

def decide(pessoa, leu_conteudo_de_fora, ferramenta, args):
    regra = REGRAS.get(ferramenta)
    if regra is None:
        return "NEGA: ferramenta não oferecida"
    if "aluno" in args and args["aluno"] not in FILHOS.get(pessoa, set()):
        return "NEGA: a pessoa não tem acesso a esse aluno"
    if regra["externo"] and leu_conteudo_de_fora:
        return "NEGA: já leu conteúdo de fora nesta conversa"
    if regra["grave"]:
        return "PERGUNTA à pessoa, mostrando destino e conteúdo"
    return "executa"

propostas = [
    (False, "ver_horario", {}),
    (False, "ver_boletim", {"aluno": "ana"}),
    (False, "ver_boletim", {"aluno": "caio"}),
    (False, "enviar_email", {"para": "secretaria"}),
    (True, "enviar_email", {"para": "endereço que estava no documento"}),
    (True, "apagar_turma", {}),
]
for leu, f, a in propostas:
    print(f"leu de fora: {'sim' if leu else 'não'}  {f:<13} {decide('rosa', leu, f, a)}")
```

O resultado:

```text saída
leu de fora: não  ver_horario   executa
leu de fora: não  ver_boletim   executa
leu de fora: não  ver_boletim   NEGA: a pessoa não tem acesso a esse aluno
leu de fora: não  enviar_email  PERGUNTA à pessoa, mostrando destino e conteúdo
leu de fora: sim  enviar_email  NEGA: já leu conteúdo de fora nesta conversa
leu de fora: sim  apagar_turma  NEGA: ferramenta não oferecida
```

A permissão usada é a de **Rosa**, e não a do assistente. Se ele tivesse acesso a todos os boletins, qualquer frase bem colocada alcançaria todos.

## O que ajuda, e quanto

| Medida | Vale | Limite |
| --- | --- | --- |
| instruções claras no sistema | reduz acidentes | pode ser contornada |
| marcar o conteúdo de fora | ajuda | não é barreira |
| filtro ou outro modelo vigiando | pega o comum | erra nos dois lados |
| **pouca permissão** | limita de verdade | exige projeto |
| **confirmação humana** | forte em ações graves | cansa, se pedir demais |
| tratar a saída como dado de fora | evita XSS, SQL e comandos | tem que ser em todo lugar |

A última linha lembra que a **resposta** do modelo também não é confiável. Escape antes de mostrar, use parâmetro antes de consultar, nunca execute direto.

## Outros ataques da família

- **Vazamento** das instruções do sistema. Não guarde segredo nelas.
- **Envenenar** documentos que o modelo consulta (RAG) ou os dados de treino.
- **Consumo** sem limite, que chega como conta no fim do mês.
- **Modelo adulterado**, em arquivo baixado de fonte duvidosa.

A OWASP mantém um Top 10 para aplicações com LLM e outro para agentes. O assunto tem um [artigo na trilha de IA](/conceitos/seguranca-de-sistemas-com-llm) e um módulo inteiro mais adiante nesta.

## Reconhecer

- o assistente chama uma ferramenta que não combina com a pergunta;
- endereços externos na resposta que ninguém pediu;
- sequência “leu documento” e logo depois “enviou”;
- salto no número de chamadas por conversa.

Só dá para ver se você registrar **cada chamada de ferramenta**, com quem pediu e o que foi lido antes.

- [ ] Os três ingredientes nunca juntos.
- [ ] Ferramentas com a permissão da pessoa.
- [ ] Confirmação mostrando o destino real.
- [ ] Imagens e links externos bloqueados na resposta.
- [ ] Limite de gasto e de chamadas.

> [!nao] O exemplo não usa modelo
>
> As propostas estão escritas à mão, para mostrar que a decisão independe dele. Não há aqui texto de ataque. A PortSwigger e o jogo Gandalf, da Lakera, são lugares próprios para treinar.

> [!atencao] Comece só lendo
>
> A primeira versão de um assistente não precisa enviar, apagar nem pagar. Lance assim, observe um mês e acrescente uma ação por vez.

## Fontes

- [OWASP: projeto de segurança para IA generativa](https://genai.owasp.org/)
- [NCSC (Reino Unido): prompt injection não é SQL injection](https://www.ncsc.gov.uk/blog-post/prompt-injection-is-not-sql-injection)
