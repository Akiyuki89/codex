> [!definicao]
>
> Um **WAF** (*web application firewall*) fica na frente do site e examina cada pedido com **regras**. Bloqueia ou registra o que se parece com um ataque conhecido.

> [!analogia] O segurança que decorou fotos
>
> Ele tem um álbum com duzentos rostos. Reconhece qualquer um deles de longe. Certa vez, barrou o sobrinho da diretora, que é a cara do 114. No mesmo dia, um senhor educado entrou, pegou a caixa registradora e saiu desejando boa tarde. Não estava no álbum.

```animacao
seguranca-das-duzentas-fotos
```

## Como ele decide

O conjunto de regras aberto mais usado é o **OWASP Core Rule Set** (CRS), que roda em motores como ModSecurity e Coraza. A linha 4.25 é a primeira de suporte longo da versão 4, lançada em março de 2026. Ele não bloqueia na primeira suspeita. Cada regra soma **pontos**, e o pedido só cai ao passar do limite.

Um modelo pequeno, com regras inventadas, para ver o comportamento:

```py modelo.py
import re

REGRAS = [(3, r"\bselect\b.+\bfrom\b"), (3, r"\bunion\b"), (4, r"<script\b"), (5, r"\.\./"), (2, r"'")]
LIMITE = 5

def pontos(texto):
    return sum(p for p, r in REGRAS if re.search(r, texto, re.I))

for linha in open("pedidos.txt", encoding="utf-8"):
    tipo, nome, corpo = linha.rstrip("\n").split("|", 2)
    n = pontos(corpo)
    barrou = n >= LIMITE
    nota = {("normal", True): "FALSO ALARME", ("ataque", False): "PASSOU"}.get((tipo, barrou), "")
    print(f"{tipo:<7}{nome:<30}{n:>2} pontos  {'bloqueia' if barrou else 'segue':<9} {nota}")
```

O resultado:

```text saída
normal matrícula da Ana               0 pontos  segue     
normal sobrenome com apóstrofo        2 pontos  segue     
normal aula de banco de dados         6 pontos  bloqueia  FALSO ALARME
normal aula de HTML                   4 pontos  segue     
ataque teste conhecido de varredor    5 pontos  bloqueia  
ataque boletim de outro aluno         0 pontos  segue     PASSOU
ataque três sucos negativos           0 pontos  segue     PASSOU
ataque estorno repetido               0 pontos  segue     PASSOU
```

Dois erros, e os dois ensinam:

- a **aula de banco de dados** foi barrada. Uma escola fala de SQL;
- os três últimos **passaram com zero pontos**. São pedidos perfeitos. Nenhum ajuste de regra resolve, porque o problema está na [regra de negócio](/conceitos/falhas-de-logica-comprar-por-valor-negativo) e na [autorização](/conceitos/autorizacao-que-nao-se-esquece).

## O mapa

| Pega bem | Pega às vezes | Não pega |
| --- | --- | --- |
| varredura automática | injeção com disfarce | IDOR e permissão |
| teste copiado da internet | XSS menos comum | lógica e preço |
| falha famosa, com regra nova | envio de arquivo | XSS só no navegador |
| volume grosseiro | robô bem-feito | senha certa, roubada |

## Implantar sem quebrar

**Quatro semanas**

```fluxo
Ligar só para registrar
Ler os falsos alarmes com quem conhece o sistema
Criar exceções pequenas: uma regra, uma rota, um campo
Bloquear em uma rota, depois nas outras
Rever todo mês
```

O CRS tem **níveis de paranoia**, de 1 a 4. Quanto maior, mais regras e mais alarmes falsos. Comece no 1.

A exceção certa é **estreita**: “a regra tal, no campo `texto`, em `/aulas/publicar`”. A exceção errada desliga a regra para o site inteiro, às seis da tarde de uma sexta, e fica.

## O melhor uso: ganhar tempo

Saiu uma falha grave em uma biblioteca, e a atualização leva três dias. Uma regra que barra aquele formato é um **remendo virtual**. Anote:

- [ ] qual falha ele cobre;
- [ ] quem atualiza o sistema, e até quando;
- [ ] a data de **retirar** o remendo.

Sem o terceiro item, daqui a dois anos haverá quarenta remendos, e ninguém saberá quais importam.

## Três cuidados

**A porta de trás.** Se o servidor aceita conexão direta, quem descobre o endereço pula o WAF. Aceite só pedidos vindos dele.

**O que ele guarda.** O registro do WAF pode conter corpo de pedidos, com senha e dado de aluno. Configure o que mascarar.

**O WAF também tem falhas.** Em 2026, o próprio CRS publicou correções de contorno mais de uma vez. Atualize como qualquer programa.

## Perceber com ele

O WAF rende mais como **sensor** que como muro. Valem um olhar:

- a mesma origem somando pontos em muitas rotas;
- bloqueio seguido de pedido **que passou**, na mesma rota: alguém está ajustando;
- bloqueio com sessão válida. Quem tem conta e está testando?

A pergunta de fechamento de qualquer alerta: *sem o WAF, isso teria funcionado?* Se a resposta for sim, há um conserto a fazer no código.

> [!nao] Modelo de estudo
>
> As cinco regras são inventadas e não servem para proteger nada. O CRS, o ModSecurity e o Coraza não rodaram aqui.

> [!atencao] Uma régua honesta
>
> Conte quantos falsos alarmes o time leu este mês e quantos ataques reais o WAF barrou. Se só o primeiro número existe, ninguém está lendo o segundo.

## Fontes

- [OWASP CRS: níveis de paranoia](https://coreruleset.org/docs/2-how-crs-works/2-2-paranoia_levels/)
- [OWASP CRS 4.25 LTS](https://coreruleset.org/20260321/announcing-crs-v4-25-lts/)
