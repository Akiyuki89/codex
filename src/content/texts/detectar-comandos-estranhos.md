> [!definicao]
>
> Muitos ataques não trazem programa nenhum: usam o que **já está** no sistema, como o interpretador de comandos. O nome em inglês é *living off the land*. Por isso, a detecção olha o **contexto**, e não o programa.

> [!analogia] O carteiro no cofre
>
> O **carteiro** entra no banco todo dia. Uniforme certo, crachá certo. Se ele entrega cartas no **balcão**, nada de mais. Mas, se o carteiro pede para usar o **cofre**, a moça estranha. Ela não precisa provar que o crachá é falso. Basta saber que **carteiro não vai ao cofre**. E, se ele ainda traz uma mala enorme e **ninguém nunca o viu**, ela chama o gerente.

```animacao
carteiro-no-cofre-cy
```

## Modelo mental

O interpretador de comandos é uma ferramenta de trabalho. O inventário, a impressora e a TI o usam todos os dias. Proibir quebra a casa, e alertar em todos afoga a fila.

O que muda entre o uso normal e o ruim:

| Pergunta | Normal | Estranho |
| --- | --- | --- |
| Quem chamou? | Serviço de inventário | **Um documento** |
| Que linha? | Curta, legível | Bloco codificado enorme |
| De que pasta? | Programas instalados | Pasta temporária |
| Assinado? | Sim | Não |
| Quantas máquinas? | Quase todas | **Uma** |

## Somar pontos

Nenhuma dessas perguntas prova algo sozinha. Este programa soma. Os blocos codificados do teste são bytes **ao acaso**, sem significado:

```py comandos.py
import math
from collections import Counter

ESCRITORIO = {"editor.exe", "planilha.exe", "leitor-pdf.exe", "correio.exe"}
INTERPRETES = {"powershell.exe", "cmd.exe", "wscript.exe", "bash"}


def entropia(texto):
    n = len(texto)
    return -sum(q / n * math.log2(q / n) for q in Counter(texto).values()) if n else 0


def sinais(e):
    maior = max(e["linha"].split(), key=len)
    if e["pai"] in ESCRITORIO and e["filho"] in INTERPRETES:
        yield 5, "documento abriu um interpretador"
    if len(maior) > 200 and entropia(maior) > 5:
        yield 3, f"bloco codificado de {len(maior)} caracteres"
    if "\\temp\\" in e["linha"].lower() or "/tmp/" in e["linha"]:
        yield 2, "pasta temporária"
    if not e["assinado"]:
        yield 2, "programa sem assinatura"
    if e["maquinas"] <= 2:
        yield 2, f"visto em {e['maquinas']} de 300 máquinas"


if __name__ == "__main__":
    import base64, random
    random.seed(1)
    bloco = base64.b64encode(random.randbytes(300)).decode()  # bytes ao acaso, sem significado
    casos = [
        dict(pai="explorer.exe", filho="editor.exe", linha="editor.exe relatorio.docx", assinado=True, maquinas=280),
        dict(pai="servico-inventario.exe", filho="powershell.exe", linha=f"powershell.exe {bloco}", assinado=True, maquinas=300),
        dict(pai="editor.exe", filho="powershell.exe", linha=f"powershell.exe {bloco}", assinado=True, maquinas=1),
        dict(pai="explorer.exe", filho="instala.exe", linha=r"C:\Users\rui\AppData\Local\Temp\instala.exe", assinado=False, maquinas=12),
    ]
    for c in casos:
        s = list(sinais(c))
        n = sum(p for p, _ in s)
        print(f"{n:2} {'ALERTA' if n >= 7 else 'fila' if n >= 4 else 'só registra':11} {c['pai']} > {c['filho']}")
        for p, m in s:
            print(f"      +{p} {m}")
```

A saída:

```text saída
 0 só registra explorer.exe > editor.exe
 3 só registra servico-inventario.exe > powershell.exe
      +3 bloco codificado de 400 caracteres
10 ALERTA      editor.exe > powershell.exe
      +5 documento abriu um interpretador
      +3 bloco codificado de 400 caracteres
      +2 visto em 1 de 300 máquinas
 4 fila        explorer.exe > instala.exe
      +2 pasta temporária
      +2 programa sem assinatura
```

O segundo e o terceiro têm **a mesma linha**, letra por letra. Um é o inventário, em todas as máquinas. O outro nasceu de um documento, em uma só. A regra que procura “linha codificada” trata os dois igual.

A **entropia** mede quão embaralhado um texto parece. Texto comum fica perto de 4, e bloco codificado passa de 5. Mede forma, e não intenção.

## A lista de trás para a frente

O truque da raridade dispensa qualquer regra:

**Dez minutos por semana**

```fluxo
Liste todo par "pai > filho" do mês
Conte em quantas MÁQUINAS apareceu
Ordene do menor para o maior
Leia as trinta primeiras linhas
```

Muito do que aparece ali é inofensivo. E quase tudo que é ruim aparece ali.

## Impacto e correção

Um comando desses pode baixar programas, ler arquivos e criar contas com o poder de **quem clicou**. Para reduzir:

- [ ] Macros vindas da internet bloqueadas
- [ ] No Windows, regras que impedem programas de escritório de abrir outros programas
- [ ] Interpretador em modo restrito para quem não precisa dele
- [ ] Registro de blocos do PowerShell (evento **4104**), que mostra o texto **já decodificado**
- [ ] Controle de quais programas podem rodar, começando pelos servidores
- [ ] Conta comum no dia a dia

O evento 4104 merece destaque: o sistema registra o que foi **executado**, depois de desembrulhado. O embaralhamento da linha deixa de ajudar quem o usou.

No Linux, o [auditd](/conceitos/auditd) entrega a mesma história: que conta rodou o quê, chamado por quem.

> [!nao] Exceção pelo nome do pai
>
> “Ignorar tudo que vem do inventário” parece razoável. Se alguém tomar o serviço de inventário, ele age invisível em **todas** as máquinas. Limite a exceção à linha exata e à assinatura.

> [!atencao] O registro tem segredos
>
> Linhas de comando trazem senhas, nomes de alunos e caminhos de arquivos. Trate esse log como dado sensível, e corrija os scripts que passam senha no comando.
