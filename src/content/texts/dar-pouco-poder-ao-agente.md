> [!definicao]
>
> **Dar pouco poder ao agente** é pôr, entre o modelo e as ferramentas, um **porteiro** em código comum. Ele confere cada chamada contra regras fixas, com a identidade de quem pediu, e é o único que tem as chaves.

> [!analogia] A mesada com o combinado na geladeira
>
> Dez reais por semana. Figurinha, pode. Acima de vinte, pergunta antes. Fogos de artifício, nunca. A criança pode ser convencida pelo colega mais esperto do mundo. O combinado não conversa com o colega, e a carteira está com a mãe.

```animacao
mesada-na-geladeira
```

## O porteiro

```py porteiro.py
from collections import Counter
from dataclasses import dataclass, field

@dataclass
class Sessao:
    pessoa: str
    papel: str
    leu_texto_de_fora: bool = False
    usos: Counter = field(default_factory=Counter)

REGRAS = {  # ferramenta: (papéis, limite por sessão, tem volta?)
    "ver_notas": ({"responsavel", "secretaria"}, 20, True),
    "remarcar_reuniao": ({"secretaria"}, 5, True),
    "cancelar_matricula": ({"secretaria"}, 1, False),
}
FILHOS = {"rosa": {"ana"}, "jorge": {"caio"}}

def porteiro(s, ferramenta, args, confirmado=False):
    if ferramenta not in REGRAS:
        return "NÃO: ferramenta fora da lista"
    papeis, limite, volta = REGRAS[ferramenta]
    if s.papel not in papeis:
        return "NÃO: o papel não permite"
    if s.papel == "responsavel" and args.get("aluno") not in FILHOS[s.pessoa]:
        return "NÃO: não é filho desta pessoa"
    if s.usos[ferramenta] >= limite:
        return "NÃO: limite da sessão"
    if (not volta or s.leu_texto_de_fora and ferramenta != "ver_notas") and not confirmado:
        return "PERGUNTAR à pessoa"
    s.usos[ferramenta] += 1
    return "sim"

rosa, lia = Sessao("rosa", "responsavel"), Sessao("lia", "secretaria")
print("Rosa, notas da Ana         ", porteiro(rosa, "ver_notas", {"aluno": "ana"}))
print("Rosa, notas do Caio        ", porteiro(rosa, "ver_notas", {"aluno": "caio"}))
print("Lia, remarcar              ", porteiro(lia, "remarcar_reuniao", {}))
lia.leu_texto_de_fora = True
print("Lia, remarcar após e-mail  ", porteiro(lia, "remarcar_reuniao", {}))
print("Lia, cancelar matrícula    ", porteiro(lia, "cancelar_matricula", {"aluno": "ana"}))
print("Lia, confirmou             ", porteiro(lia, "cancelar_matricula", {"aluno": "ana"}, True))
print("Lia, mais uma, confirmada  ", porteiro(lia, "cancelar_matricula", {"aluno": "caio"}, True))
print("ferramenta inventada       ", porteiro(lia, "apagar_banco", {}))
```

O resultado:

```text saída
Rosa, notas da Ana          sim
Rosa, notas do Caio         NÃO: não é filho desta pessoa
Lia, remarcar               sim
Lia, remarcar após e-mail   PERGUNTAR à pessoa
Lia, cancelar matrícula     PERGUNTAR à pessoa
Lia, confirmou              sim
Lia, mais uma, confirmada   NÃO: limite da sessão
ferramenta inventada        NÃO: ferramenta fora da lista
```

Repare no que o porteiro **não** recebe: a conversa. O modelo pode explicar que “a diretora autorizou”, e não há onde escrever isso. A autorização vem da sessão.

E repare na quarta linha. A mesma ação, da mesma pessoa, passou a pedir confirmação porque o agente leu um texto de fora. A sessão ficou **menos confiável**, e o código se lembra.

## Credencial que combina com a tarefa

O porteiro tem as chaves. O modelo nunca as vê. E as chaves são pequenas:

- em nome da **pessoa**, e não de uma conta geral;
- só para aquele conjunto de dados;
- por minutos;
- diferentes por ferramenta, para cortar uma sem derrubar tudo.

O agente é uma [identidade de máquina](/conceitos/contas-de-servico-e-identidade-de-maquinas), com dono, prazo e revisão.

## Perguntar bem

Pedir confirmação de tudo treina a pessoa a apertar “sim”. Peça pouco, e mostre o **efeito**:

| Ruim | Bom |
| --- | --- |
| “Executar `cancelar_matricula(id=3141)`?” | “Cancelar a matrícula de **Ana Souza**, 6.º ano. Ela perde a vaga hoje. Não dá para desfazer.” |
| “Permitir acesso ao e-mail?” | “Enviar **1** mensagem para Rosa, com este texto: …” |
| “Continuar?” | “Isto é diferente do que você pediu: o pedido era só remarcar.” |

O texto da confirmação é escrito pelo **porteiro**, com dados do banco. Se o modelo escrever, uma ordem escondida escreve também a pergunta.

- [ ] Botão de recusar tão fácil quanto o de aceitar.
- [ ] Nada de “lembrar minha escolha” em ação sem volta.
- [ ] Uma segunda pessoa para o que é grave.

## Preferir o que tem volta

Mandar para a lixeira, em vez de apagar. Rascunho, em vez de envio. Agendar para daqui a dez minutos, com “desfazer”. Cada ação que ganha volta é uma confirmação a menos.

## Quando ele executa código

Alguns agentes escrevem e rodam programas. Aí a parede é a do sistema:

- [ ] contêiner ou máquina descartável, sem dado real;
- [ ] sem rede, ou com lista de destinos;
- [ ] pasta de trabalho própria, e o resto só leitura;
- [ ] limite de tempo, memória e processos;
- [ ] nenhuma credencial no ambiente. Nem a sua, do terminal.

A última pega quem usa assistente de programação: ele roda com o **seu** usuário, e o seu usuário alcança as suas chaves.

## Parar

Um interruptor que: impede ações novas, cancela a credencial e avisa. Teste uma vez por mês. Se parar o agente exige achar “quem sabe onde ele roda”, não há interruptor.

## Perceber

- recusas do porteiro: uma sequência delas é sinal de ordem estranha;
- confirmações recusadas pela pessoa: **leia todas**. Alguém percebeu algo;
- confirmações aceitas em menos de dois segundos;
- limites atingidos.

> [!nao] Um porteiro pequeno
>
> Regras e pessoas são inventadas, e não há modelo por trás. Em produção, o porteiro também valida cada argumento e registra a decisão.

> [!atencao] Escreva a lista do “nunca”
>
> Três ações que o agente jamais fará, nem com confirmação. Ponha no código e em um teste. É o combinado da geladeira.

## Fontes

- [OWASP: poder excessivo](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/)
- [NIST: perfil de IA generativa](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf)
