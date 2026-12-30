> [!definicao]
>
> O **Falco** é um programa aberto que observa as chamadas que os programas fazem ao **núcleo** do Linux, em cada máquina do cluster, e avisa quando uma delas combina com uma **regra**. Diz, em segundos, coisas como “abriram um shell no contêiner do portal”.

> [!analogia] O professor de natação na borda
>
> Há raia, placa de profundidade e regra no mural. Ainda assim alguém fica na borda, **olhando**. Não segura ninguém pela mão. Conhece o jeito de cada um nadar, e apita quando um braço bate diferente. Criança rindo e criança se afogando fazem barulhos parecidos. Ele aprendeu a distinguir.

```animacao
professor-na-borda
```

## Por que combina com contêineres

Um servidor antigo faz mil coisas. Um contêiner faz **uma**. O do portal abre a porta 8080, lê os seus arquivos e fala com o banco. Tudo o que sair disso é notícia:

- shell aberto;
- programa que não estava na imagem;
- leitura de `/etc/shadow`;
- escrita em pasta de programas;
- conexão para um lugar novo;
- gerenciador de pacotes rodando em produção.

## Como ele vê

Uma sonda em **eBPF** no núcleo entrega os eventos. Um módulo do núcleo é a alternativa, em sistemas antigos. Desde a versão 0.44, de 2026, saíram a sonda eBPF **antiga** e o suporte ao gVisor: guias velhos citam os dois. No Kubernetes, ele roda como um pod por máquina e enriquece cada evento com pod, espaço e imagem.

Também lê outras fontes por *plugins*: a auditoria da API do Kubernetes, o CloudTrail.

## Uma regra

```yaml regras.yaml
- macro: em_conteiner
  condition: container.id != host
- list: shells
  items: [sh, bash, ash, zsh]
- rule: Shell aberto em contêiner
  desc: Alguém abriu um terminal onde não deveria haver um
  condition: evt.type in (execve, execveat) and em_conteiner and proc.name in (shells) and proc.tty != 0
  output: "shell em %container.name por %user.name (pai=%proc.pname)"
  priority: WARNING
  tags: [container, mitre_execution]
```

Quatro partes: **lista** e **macro**, para reaproveitar; **condição**; **saída**, com os campos que ajudam quem acorda às três; **prioridade**. O projeto mantém um conjunto pronto, dividido por maturidade. Comece pelas estáveis.

## Cem eventos em casa

O Falco não rodou aqui. Para entender o trabalho, um avaliador em Python aplica três regras a eventos inventados:

```py avalia.py
import json
import sys

SHELLS, SENSIVEIS = {"sh", "bash", "ash"}, {"/etc/shadow", "/etc/sudoers"}
EXCECAO = "--com-excecao" in sys.argv
REGRAS = [
    ("AVISO  ", "shell em contêiner", lambda e: e["proc"] in SHELLS and not (EXCECAO and e["c"] == "copia" and e["pai"] == "cron" and e["arq"] == "/scripts/copia.sh")),
    ("CRÍTICO", "programa fora da imagem", lambda e: not e["na_imagem"]),
    ("AVISO  ", "leitura de arquivo sensível", lambda e: e["arq"] in SENSIVEIS),
]
n, linhas = 0, []
for l in open("ev.jsonl"):
    e = json.loads(l)
    n += 1
    for p, nome, regra in REGRAS:
        if regra(e):
            linhas.append(f"{e['h']} {p} {nome}: {e['c']}, {e['proc']} (pai {e['pai']})" + (f" -> {e['dest']}" if e["dest"] else ""))
print(n, "eventos,", len(linhas), "avisos")
if EXCECAO:
    print("\n".join(linhas))
```

O resultado:

```text saída
100 eventos, 29 avisos
100 eventos, 5 avisos
10:12 AVISO   shell em contêiner: portal, sh (pai runc)
14:41 AVISO   shell em contêiner: portal, sh (pai node)
14:42 AVISO   leitura de arquivo sensível: portal, cat (pai sh)
14:43 CRÍTICO programa fora da imagem: portal, xsync (pai sh)
14:44 CRÍTICO programa fora da imagem: portal, xsync (pai sh) -> 203.0.113.70:443
```

Sem exceção, 24 avisos por dia vinham da cópia de hora em hora. Em uma semana, ninguém mais lê. A exceção citou **contêiner, pai e script**. Se fosse “ignore o contêiner da cópia”, um invasor ali seria invisível.

Agora leia os que sobraram:

- **10:12**, pai `runc`, com terminal: alguém da equipe usou `exec`. Pergunte, e registre.
- **14:41**, pai `node`: o **próprio portal** abriu um shell. Ninguém faz isso de propósito. Os três avisos seguintes contam o resto.

O campo “pai” separou o descuido do ataque. Coloque-o em toda saída.

## Do aviso à ação

O Falco **avisa**. Quem reage é outra peça, ligada a ele:

| Reação | Quando |
| --- | --- |
| mensagem para o plantão | sempre |
| isolar o pod com uma regra de rede | crítico e muito certo |
| guardar o estado antes | sempre que for isolar |
| apagar o pod | quase nunca: apaga a prova, e outro nasce igual, com a mesma falha |

## Instalar sem sofrer

**Primeiro mês**

```fluxo
Instalar em um ambiente de teste, com as regras estáveis
Uma semana ouvindo, sem acordar ninguém
Exceções estreitas, no Git, com motivo
Ligar o plantão só para as críticas
Testar toda semana, com um evento inofensivo
```

O teste: abrir um shell, com aviso prévio, em um contêiner de teste, e contar os segundos até a mensagem.

- [ ] Um agente em **todas** as máquinas, com alerta se algum parar.
- [ ] Avisos enviados para fora do cluster.
- [ ] Regras e exceções versionadas e revisadas.
- [ ] Versão da sonda igual à do programa: a 0.44 não aceita a anterior.

## O que ele não vê

- o conteúdo do tráfego cifrado;
- abuso que parece uso normal: ler as notas de **outra** turma pelo portal;
- o que acontece em máquina sem agente, como as funções;
- um invasor que já manda no núcleo.

Alternativas parecidas: Tetragon e os EDRs com suporte a contêineres. Em servidor comum, o [auditd](/conceitos/auditd) faz parte do trabalho.

> [!nao] Sem Falco ligado
>
> A regra em YAML segue a documentação e não foi carregada. Os eventos são inventados, e o avaliador é uma imitação.

> [!atencao] A primeira regra sua
>
> Pense em algo que **nunca** acontece no seu contêiner e que seria grave. Escreva só essa. Uma regra que você entende vale mais que cem que chegaram prontas.

## Fontes

- [Falco: regras](https://falco.org/docs/concepts/rules/)
- [Falco 0.44: o que saiu](https://falco.org/blog/falco-0-44-0/)
