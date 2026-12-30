> [!definicao]
>
> O **ciclo de desenvolvimento** é o caminho de uma ideia até virar programa em uso: pensar, desenhar, escrever, revisar, testar, publicar, cuidar. **Segurança no ciclo** é pôr uma pergunta pequena em cada etapa, em vez de uma auditoria enorme no fim.

> [!analogia] A reforma da cozinha
>
> No desenho, mudar a tomada de lugar é passar a borracha. Com a parede de pé, é quebrar azulejo. Com a família morando, é uma semana sem fogão. E o eletricista que só aparece **no último dia** só pode dizer “devia ter sido ali”. Melhor convidá-lo quando ainda é lápis.

```animacao
reforma-da-cozinha
```

## Uma pergunta por fase

| Fase | Pergunta | Resultado |
| --- | --- | --- |
| Ideia | que dados isso toca? | uma marca na tarefa: sensível ou não |
| Desenho | o que pode dar errado? | [ameaças](/conceitos/modelar-ameacas-com-o-time) e controles |
| Escrita | estou usando o caminho pronto? | código com as peças seguras da casa |
| Revisão | falta alguma checagem? | [revisão](/conceitos/revisao-de-codigo-com-olhos-de-seguranca) |
| Teste | quem **não** pode, consegue? | [testes](/conceitos/testes-de-seguranca-automatizados) que rodam sozinhos |
| Publicação | é o mesmo que foi revisado? | [esteira](/conceitos/seguranca-no-pipeline) |
| Uso | como saberíamos? | registro, alerta e canal de aviso |

Em inglês, a ideia de puxar isso para o começo chama-se ***shift left***, “mover para a esquerda” na linha do tempo. Ela não dispensa o lado direito: quem só olha antes de publicar não vê o que acontece depois.

## Nem tudo merece a mesma atenção

Trocar a cor de um botão não pede análise de ameaça. Se tudo pedir, o time para de fazer. Um filtro simples decide:

```text tarefas.csv
id,titulo,toca
101,trocar a cor do botão,
102,responsável vê o boletim pelo celular,dados pessoais;login
103,importar notas de planilha,arquivo de fora
104,corrigir acento no rodapé,
105,pagamento da excursão por Pix,dinheiro;serviço externo
106,relatório de faltas para a direção,dados pessoais
```

```py triagem.py
import csv

PESO = {"dinheiro": 3, "login": 3, "dados pessoais": 2, "arquivo de fora": 2, "serviço externo": 1}

for t in csv.DictReader(open("tarefas.csv", encoding="utf-8")):
    motivos = [m for m in t["toca"].split(";") if m]
    pontos = sum(PESO[m] for m in motivos)
    acao = "conversa de 45 min" if pontos >= 4 else "lista de conferência" if pontos else "segue normal"
    print(f"{t['id']}  {acao:<21} {t['titulo']}")
```

O resultado:

```text saída
101  segue normal          trocar a cor do botão
102  conversa de 45 min    responsável vê o boletim pelo celular
103  lista de conferência  importar notas de planilha
104  segue normal          corrigir acento no rodapé
105  conversa de 45 min    pagamento da excursão por Pix
106  lista de conferência  relatório de faltas para a direção
```

De seis tarefas, **duas** pedem conversa. Duas pedem só uma lista. As outras seguem.

## Versão mínima para um time pequeno

1. **Na tarefa**: a marca “sensível”, com o motivo.
2. **No desenho**: 45 minutos de conversa para as sensíveis.
3. **No pedido de revisão**: quatro perguntas fixas.
4. **Na esteira**: segredo e biblioteca vulnerável barrados sozinhos.
5. **No ar**: um [canal de aviso](/conceitos/programa-de-recompensa-e-canal-de-denuncia) e alguém que lê.

As quatro perguntas, prontas para o modelo de pedido de revisão:

```text pull_request_template.md
## Segurança
- [ ] Quem pode usar isto? Onde está a checagem?
- [ ] O que vem de fora foi validado no servidor?
- [ ] O que vai para o registro? Há dado pessoal ou senha?
- [ ] Biblioteca nova? Por que esta?
```

Não se aplica? Escreva “não se aplica”. O valor está em parar para pensar por um minuto.

## Os nomes grandes

| Modelo | Serve para |
| --- | --- |
| **NIST SSDF** (SP 800-218, versão 1.1) | lista de práticas, em quatro grupos: preparar a organização, proteger o software, produzir software bem protegido e responder a falhas |
| **OWASP SAMM** | medir em que ponto você está e escolher o próximo passo |
| **[OWASP ASVS](/conceitos/requisitos-de-seguranca-e-asvs)** | requisitos que se podem testar |

Use-os como cardápio. Ninguém adota inteiro no primeiro ano.

## Como saber se está funcionando

- Quanto tempo entre achar uma falha e corrigir?
- As falhas aparecem **antes** ou depois de publicar?
- O mesmo tipo de falha voltou?

A terceira é a melhor. Se SQL montado por texto aparece todo mês, o conserto não é na revisão: é oferecer um [caminho seguro](/conceitos/padroes-seguros-por-padrao).

- [ ] Critério de tarefa sensível combinado
- [ ] Quem conduz a conversa de ameaças
- [ ] Modelo de pedido de revisão
- [ ] Prazo de correção por gravidade
- [ ] Um dado acompanhado por mês

> [!nao] O porteiro da véspera
>
> Se a segurança só aparece para dizer “não” na véspera da entrega, o time aprende a não convidar. Entre cedo, e leve uma solução junto com o problema.

> [!atencao] Escolha a última falha
>
> Pegue a mais recente e pergunte em que fase ela poderia ter sido vista. Comece o seu ciclo por **essa** fase.
