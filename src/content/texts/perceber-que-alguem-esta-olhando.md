> [!definicao]
>
> **Detectar reconhecimento** é notar que alguém está mapeando a sua rede ou os seus sistemas, pelo padrão das perguntas: muitas portas, muitas máquinas ou muitos nomes, com poucas respostas úteis.

> [!analogia] Os passos no cascalho
>
> A calçada da rua tem gente o dia todo, e ninguém levanta da cama por isso. O caminho de pedrinhas até a janela é diferente. De noite, dois passos ali acordam a casa inteira. As pedrinhas custaram pouco e não erram, porque ninguém tem motivo para pisar nelas.

```animacao
passos-no-cascalho
```

## Três desenhos

| Padrão | Parece | Costuma ser |
| --- | --- | --- |
| **vertical** | uma origem, muitas portas, uma máquina | estudar um alvo |
| **horizontal** | uma origem, uma porta, muitas máquinas | procurar um serviço |
| **lento** | os mesmos, espalhados por horas | alguém com cuidado |

Um limite simples pega os dois primeiros. O terceiro escapa de janela curta, então some por **dia** também.

## A regra, com um cuidado

Um pedaço do registro de conexões **recusadas** do firewall:

```py olhar.py
from collections import defaultdict

AUTORIZADOS = {"10.20.0.3": "escâner da casa"}
portas, maquinas, fora = defaultdict(set), defaultdict(set), set()
n_fora = 0
for l in open("recusas.log"):
    hora, de, para, porta = l.split()
    if not de.startswith("10."):
        n_fora += 1
        fora.add(de)
        continue
    portas[de, para].add(porta)
    maquinas[de, porta].add(para)

print(f"de fora: {n_fora} recusas de {len(fora)} endereços no dia. Só para o relatório.")
for (de, para), p in portas.items():
    if len(p) >= 10 and de not in AUTORIZADOS:
        print(f"ALERTA vertical:   {de} tentou {len(p)} portas de {para}")
for (de, porta), m in maquinas.items():
    if len(m) >= 10:
        print(f"{'(' + AUTORIZADOS[de] + ')' if de in AUTORIZADOS else 'ALERTA horizontal:'} {de} procurou a porta {porta} em {len(m)} máquinas")
```

O resultado:

```text saída
de fora: 400 recusas de 189 endereços no dia. Só para o relatório.
ALERTA vertical:   10.20.1.44 tentou 13 portas de 10.20.0.5
ALERTA horizontal: 10.20.1.31 procurou a porta 445 em 12 máquinas
(escâner da casa) 10.20.0.3 procurou a porta 22 em 30 máquinas
```

A `10.20.1.44` levou **mais de dezessete horas** para tentar treze portas. Em janelas de um minuto, ficaria invisível. Somando o dia, apareceu.

O escâner da casa foi reconhecido, e **continua na saída**. Lista de exceção que cala tudo é um ótimo esconderijo: quem tomar aquela máquina varre à vontade. Confira também se o **horário** é o combinado.

## O chão de cascalho

Melhor que contar é ter algo que **ninguém** deveria tocar:

- um endereço de rede sem máquina nenhuma. Qualquer conexão a ele é suspeita;
- uma porta de banco falsa em um servidor antigo;
- uma pasta compartilhada chamada “senhas”, vazia e vigiada;
- uma conta de administração que não existe em lugar nenhum, só no monitoramento.

Isso é um [honeypot](/conceitos/honeypots) em miniatura. Custa minutos e gera quase nenhum alarme falso. Impressoras e programas de inventário são os culpados inocentes mais comuns: exclua pelo nome.

## Depois do olhar

O alerta de reconhecimento interno pede poucas perguntas, na ordem:

1. **De quem é** a máquina de origem, e quem estava nela?
2. Que **programa** abriu as conexões?
3. Alguma foi **aceita**? É para lá que se olha.
4. O que mais aquela máquina fez na última hora?

E a terceira pergunta também vale para fora. Entre milhares de recusas, a que importa é a conexão que **não** está no registro de recusas.

## Para fora, use a foto

Alertas não servem para o reconhecimento que acontece longe, nos [buscadores e livros públicos](/conceitos/certificados-publicos-contam-segredos). Ali a resposta é publicar menos e olhar a própria ficha.

- [ ] Recusas do firewall interno registradas e centralizadas.
- [ ] Alerta vertical e horizontal, só para origem interna.
- [ ] Soma diária, para o visitante paciente.
- [ ] Uma isca em cada rede.
- [ ] Teste trimestral com uma varredura combinada.

> [!nao] Registro fabricado
>
> O dia inteiro de recusas foi gerado por um programa, com os quatro personagens dentro. O detector não sabia quais eram.

> [!atencao] Um endereço vazio
>
> Escolha um número livre em cada rede e crie um alerta para qualquer conexão a ele. É a detecção com melhor custo que você fará neste ano.

## Fontes

- [ATT&CK T1046: Network Service Discovery](https://attack.mitre.org/techniques/T1046/)
- [ATT&CK T1595: Active Scanning](https://attack.mitre.org/techniques/T1595/)
