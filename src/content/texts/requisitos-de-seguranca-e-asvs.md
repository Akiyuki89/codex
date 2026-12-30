> [!definicao]
>
> Um **requisito** é algo que o sistema precisa cumprir. O **ASVS** (*Application Security Verification Standard*) é uma lista de requisitos de segurança para aplicações, mantida pela OWASP, gratuita, organizada por assunto e por nível de exigência.

> [!analogia] “Traga algo para a festa”
>
> Com esse pedido, vieram onze garrafas de refrigerante e nenhum prato. No ano seguinte, a lista dizia: “Rui: 30 copos. Ana: bolo **sem amendoim**.” Agora dá para conferir na porta. E o “sem amendoim” foi escrito porque alguém lembrou do Caio.

```animacao
lista-da-festa
```

## Do desejo ao requisito

| Desejo | Requisito que se confere |
| --- | --- |
| “login seguro” | depois de 10 senhas erradas em 5 minutos, a conta espera 15 |
| “proteger os dados” | responsável só vê boletim de aluno **vinculado** a ele; senão, 404 |
| “ter registro” | toda exportação grava quem, quando e quantas linhas |
| “senhas fortes” | recusar as 3 mil senhas mais comuns |

O teste do requisito: **duas pessoas** olham o sistema e chegam à mesma resposta, sim ou não?

## O que não pode acontecer

As histórias dizem o que a pessoa **quer** fazer. Escreva ao lado o que alguém **não deve** conseguir:

```text historia-102.md
COMO  responsável
QUERO ver o boletim pelo celular
PARA  acompanhar as notas

NÃO PODE ACONTECER
- ver o boletim de outra criança trocando o número no endereço
- continuar vendo depois de perder a guarda
- a nota aparecer na notificação com a tela bloqueada
```

A segunda e a terceira ninguém tinha pensado. Elas saíram de uma pergunta à secretaria.

## O ASVS

A versão atual é a **5.0.0**, de maio de 2025: 17 capítulos e cerca de 350 requisitos, em três níveis:

| Nível | Para quem |
| --- | --- |
| 1 | o mínimo, para toda aplicação; cerca de 20% da lista |
| 2 | o que a maioria deveria buscar; somado ao 1, cerca de 70% |
| 3 | onde uma falha é gravíssima: saúde, dinheiro, infraestrutura |

Três exemplos, traduzidos:

| Código | O que pede | Nível |
| --- | --- | --- |
| `v5.0.0-1.2.4` | consultas ao banco com parâmetros, ou proteção equivalente | 1 |
| `v5.0.0-2.2.2` | validação feita em uma camada confiável, no servidor | 1 |
| `v5.0.0-16.5.1` | erro inesperado devolve mensagem genérica, sem detalhes internos | 2 |

O código tem versão de propósito. Os números mudam de uma edição para outra, e sem a versão ninguém sabe do que você fala.

## Escolher, e não engolir

Trezentos e cinquenta de uma vez param qualquer time. Um caminho:

1. Leia só o **nível 1**.
2. Risque o que não existe no seu sistema. Não usa OAuth? Fora.
3. Marque o que já cumpre, **com prova**.
4. Do que falta, escolha cinco para este mês.

## Ligar ao teste

Um requisito sem teste volta a falhar em silêncio. Guarde os dois lado a lado:

```text requisitos.csv
codigo,resumo,teste
v5.0.0-1.2.4,consultas com parâmetros,test_busca_com_aspas
v5.0.0-2.2.2,validação no servidor,test_nota_fora_da_faixa
v5.0.0-16.5.1,erro genérico,test_erro_sem_detalhe
ESCOLA-01,boletim só do vinculado,test_boletim_de_outro
ESCOLA-02,exportação registrada,
```

```py cobertura.py
import csv
import re

testes = set(re.findall(r"def (test_\w+)", open("test_portal.py").read()))

for r in csv.DictReader(open("requisitos.csv", encoding="utf-8")):
    if not r["teste"]:
        estado = "SEM TESTE"
    elif r["teste"] not in testes:
        estado = "TESTE SUMIU"
    else:
        estado = "ok"
    print(f"{estado:<12} {r['codigo']:<14} {r['resumo']}")
```

O resultado:

```text saída
ok           v5.0.0-1.2.4   consultas com parâmetros
ok           v5.0.0-2.2.2   validação no servidor
TESTE SUMIU  v5.0.0-16.5.1  erro genérico
ok           ESCOLA-01      boletim só do vinculado
SEM TESTE    ESCOLA-02      exportação registrada
```

O segundo aviso é precioso. Alguém apagou ou renomeou o teste, e o requisito ficou sem guarda.

## Quem escreve

O time de produto conhece a regra; quem programa, o limite; alguém de segurança, o abuso. Sozinho, qualquer um dos três esquece algo. Quinze minutos juntos, na criação da história, resolvem.

- [ ] Dá para responder sim ou não
- [ ] Diz quem, o quê e o limite
- [ ] Inclui o que não pode acontecer
- [ ] Tem teste, ou data para ter
- [ ] Cita a origem: lei, ASVS, conversa

> [!nao] Copiar a lista para o contrato
>
> “Deve cumprir o ASVS” sem nível nem versão é outra vez “traga algo para a festa”. Escreva: ASVS 5.0.0, nível 1, com estas exceções.

> [!atencao] Use com fornecedores
>
> Antes de contratar um sistema, mande dez requisitos e peça **como** cada um é cumprido. A qualidade das respostas diz mais que o folheto.
