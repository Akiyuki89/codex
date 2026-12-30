> [!definicao]
>
> **Privacidade desde o projeto** (*privacy by design*) é tratar a proteção das pessoas como parte do desenho, desde a primeira conversa. **Por padrão** quer dizer que quem não configura nada já está protegido. É a irmã da [segurança por projeto](/conceitos/seguranca-por-projeto-e-por-padrao).

> [!analogia] A janela do banheiro
>
> Na planta, põe-se vidro fosco, no alto, e ninguém precisa pensar nisso nunca mais. Quem esquece compra cortina, depois película, depois briga com o vizinho. E mesmo assim, um dia, alguém esquece a cortina aberta.

```animacao
janela-do-banheiro
```

## O pedido

*“Queremos um aplicativo para os passeios. Os pais acompanham o filho no mapa, em tempo real. Guardamos tudo, para melhorar o serviço.”*

Parece ótimo. O time desenhou, no papel, o que seria guardado: **a posição de cada criança, a cada dez segundos, para sempre**, vista por qualquer pai.

## Cinco perguntas

| Pergunta | Primeira ideia | Depois |
| --- | --- | --- |
| **Precisamos?** | posição de cada criança | posição do **ônibus** |
| **Com que detalhe?** | a cada 10 segundos, exata | a cada 2 minutos, no ponto do trajeto |
| **Quem vê?** | todos os pais | pais daquele passeio, naquele dia |
| **Até quando?** | para sempre | apaga ao fim do dia |
| **E se vazar?** | mapa da rotina de 400 crianças | onde o ônibus esteve hoje |

A última é a mais forte. Leia as duas respostas de novo. **O que não existe não vaza.**

E o que os pais queriam, de verdade? Saber se o ônibus chegou. A versão nova responde, gasta menos bateria, menos servidor e menos código.

## Por padrão

| Escolha | Padrão ruim | Padrão bom |
| --- | --- | --- |
| foto da criança | visível para a turma | só para a família |
| avisos | todos ligados, com nome na tela bloqueada | essenciais, sem nome |
| “lembrar de mim” | marcado | desmarcado |
| dados de uso | enviados | desligados até a pessoa aceitar |

Pouca gente abre as configurações. **O padrão é a decisão.** Para produtos usados por crianças, o Estatuto Digital da Criança e do Adolescente (Lei 15.211/2025) torna obrigatório o nível mais protetor.

E cuidado com o caminho torto: o botão “aceitar” grande e verde, ao lado de um “gerenciar preferências” cinza e minúsculo. A pessoa clicou, e não escolheu.

## No código

O padrão bom mora em um lugar que não dá para esquecer. Aqui, uma classe em que o dado sensível **não aparece** sem pedido explícito:

```py aluno.py
from dataclasses import dataclass, field

@dataclass
class Aluno:
    numero: int
    nome: str
    turma: str
    foto_publica: bool = False                     # padrão: protegido
    condicao: str = field(default="", repr=False)  # não sai em print nem em registro

    def para(self, quem):
        base = {"nome": self.nome.split()[0], "turma": self.turma}
        if quem == "secretaria":
            return {**base, "nome": self.nome, "numero": self.numero}
        if quem == "cantina":
            return {**base, "condicao": self.condicao or "nada a informar"}
        return base                                # papel desconhecido vê o mínimo

a = Aluno(41, "Ana Exemplo", "5A", condicao="alergia a leite")
print("registro:  ", a)
for quem in ("secretaria", "cantina", "visitante"):
    print(f"{quem + ':':<11}", a.para(quem))
```

O resultado:

```text saída
registro:   Aluno(numero=41, nome='Ana Exemplo', turma='5A', foto_publica=False)
secretaria: {'nome': 'Ana Exemplo', 'turma': '5A', 'numero': 41}
cantina:    {'nome': 'Ana', 'turma': '5A', 'condicao': 'alergia a leite'}
visitante:  {'nome': 'Ana', 'turma': '5A'}
```

Três decisões estão aí: a condição não vai para o registro; cada papel recebe só o seu; e papel **desconhecido** cai no mínimo, e não no máximo.

## O relatório de impacto

Quando o risco é alto (dados sensíveis, crianças, muita gente, vigilância, decisão automática), escreva o **RIPD**, relatório de impacto. Ele não precisa de cinquenta páginas:

```text ripd-passeios.md
RELATÓRIO DE IMPACTO: Aplicativo de Passeios           Versão 1, 2026-12-30
1. O que é        pais veem se o ônibus chegou; posição do ônibus, só durante o passeio
2. Dados          posição do ônibus; lista de presença (nome, turma)
3. Por que assim  a primeira ideia seguia cada criança; recusada por ser desnecessária
4. O que pode dar errado               chance    estrago    o que fazemos
   estranho vê onde está o ônibus      média     alto       acesso só com convite do dia;
                                                            posição com 2 minutos de atraso
   lista de presença enviada a errado  média     médio      sem nome completo no aviso
   dados ficam guardados               baixa     médio      apagamento às 23h, com alerta
5. Sobrou         risco baixo. Aceito por Marta.
6. Ouvidos        duas famílias, a motorista, Lia (encarregada)
7. Rever          em junho, ou se mudar algo na linha 1
```

A linha 3 é a mais valiosa: mostra que houve **escolha**. A ANPD pode pedir esse documento.

## Encaixar no trabalho

- [ ] “Há dado pessoal novo?” no modelo de tarefa
- [ ] As cinco perguntas na conversa de [desenho](/conceitos/modelar-ameacas-com-o-time)
- [ ] Padrões revistos por alguém de fora do time
- [ ] Teste automático: papel desconhecido recebe o mínimo
- [ ] RIPD para o que envolve crianças, saúde ou localização

> [!nao] “Depois a gente limita”
>
> O dado que todos já se acostumaram a ver ninguém aceita perder. Tirar custa dez vezes mais que não colocar.

> [!atencao] Leia em voz alta para uma mãe
>
> “Vamos guardar onde seu filho está, a cada dez segundos, para sempre.” Se você não teria coragem de dizer a frase, mude o desenho.

## Fontes

- [Lei 15.211/2025](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15211.htm)
- [LGPD, art. 46, § 2º](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm)
